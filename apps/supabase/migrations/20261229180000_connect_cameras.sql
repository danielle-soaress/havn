create table private.point_credentials (
  account_id uuid primary key references auth.users (id) on delete cascade,
  point_id uuid not null references public.points (id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '24 hours',
  used_at timestamptz
);

create index point_credentials_point_id_idx on private.point_credentials (point_id);

create function private.create_point_credential(target_point_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  target public.points;
  new_account_id uuid := gen_random_uuid();
  account_code text := encode(extensions.gen_random_bytes(6), 'hex');
  secret text := upper(encode(extensions.gen_random_bytes(16), 'hex'));
begin
  select * into target from public.points where id = target_point_id for update;

  if target.id is null then
    raise exception 'this point does not exist' using errcode = 'PT404';
  end if;
  if target.status <> 'active' then
    raise exception 'this point is disabled' using errcode = 'PT409';
  end if;
  if exists (
    select 1 from public.alerts
    where point_id = target.id and status in ('new', 'acknowledged', 'pending_close')
  ) then
    raise exception 'this point has an open alert' using errcode = 'PT409';
  end if;

  update public.points set auth_user_id = null where id = target.id;
  delete from auth.users
  where id = target.auth_user_id
    or id in (select account_id from private.point_credentials where point_id = target.id);

  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change, email_change_token_new
  )
  values (
    '00000000-0000-0000-0000-000000000000', new_account_id, 'authenticated', 'authenticated',
    account_code || '@points.havn.invalid', extensions.crypt(secret, extensions.gen_salt('bf')), now(),
    '{"provider": "email", "providers": ["email"]}', '{}', now(), now(), '', '', '', ''
  );
  insert into auth.identities (provider_id, user_id, identity_data, provider, created_at, updated_at)
  values (
    new_account_id::text, new_account_id,
    jsonb_build_object(
      'sub', new_account_id::text, 'email', account_code || '@points.havn.invalid', 'email_verified', true
    ),
    'email', now(), now()
  );
  insert into private.point_credentials (account_id, point_id) values (new_account_id, target.id);

  return 'hv_pt_' || upper(account_code) || secret;
end;
$$;

create function private.lock_credential()
returns private.point_credentials
language plpgsql
security definer
set search_path = ''
as $$
declare
  credential private.point_credentials;
begin
  select c.* into credential
  from private.point_credentials c
  join public.points p on p.id = c.point_id
  where c.account_id = (select auth.uid()) and p.status = 'active'
  for update;

  if credential.account_id is null then
    raise exception 'this account is not a credential' using errcode = 'insufficient_privilege';
  end if;
  if credential.used_at is null and credential.expires_at < now() then
    raise exception 'this credential has expired' using errcode = 'PT410';
  end if;

  return credential;
end;
$$;

create function public.check_credential()
returns table (point_id uuid, point_name text, location_name text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  credential private.point_credentials := private.lock_credential();
begin
  return query
  select p.id, p.name, l.name
  from public.points p
  join public.locations l on l.id = p.location_id
  where p.id = credential.point_id;
end;
$$;

create function public.connect_device(node_type text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  credential private.point_credentials := private.lock_credential();
begin
  if credential.used_at is not null then
    return;
  end if;

  update public.points p
  set auth_user_id = credential.account_id,
    node_type = connect_device.node_type,
    last_seen_at = now()
  where p.id = credential.point_id;

  update private.point_credentials set used_at = now() where account_id = credential.account_id;

  update auth.users
  set encrypted_password = extensions.crypt(
    encode(extensions.gen_random_bytes(32), 'hex'), extensions.gen_salt('bf')
  )
  where id = credential.account_id;
end;
$$;

create function public.point_heartbeat()
returns table (
  org_id uuid,
  point_name text,
  in_vehicle boolean,
  confirmation_preset text,
  server_time timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller public.points := private.lock_current_point();
begin
  update public.points p set last_seen_at = now() where p.id = caller.id;

  return query
  select caller.org_id, caller.name, l.location_type = 'vehicle', s.confirmation_preset, now()
  from public.locations l
  join public.organization_settings s on s.org_id = l.org_id
  where l.id = caller.location_id;
end;
$$;

grant execute on function
  public.check_credential(),
  public.connect_device(text),
  public.point_heartbeat()
to authenticated;

create policy "only a point announces that it is online"
  on realtime.messages for insert to authenticated
  with check (
    extension = 'presence'
    and exists (
      select 1 from public.points p
      where p.auth_user_id = (select auth.uid())
        and p.status = 'active'
        and 'point:' || p.id = (select realtime.topic())
    )
  );

create policy "who reads a point sees whether it is online"
  on realtime.messages for select to authenticated
  using (
    extension in ('presence', 'broadcast')
    and exists (
      select 1 from public.points p
      where p.id = case
        when (select realtime.topic()) ~ '^point:[0-9a-f-]{36}$'
          then split_part((select realtime.topic()), ':', 2)::uuid
      end
    )
  );
