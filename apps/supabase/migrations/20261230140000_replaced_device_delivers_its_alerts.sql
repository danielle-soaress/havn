alter table private.point_credentials add column replaced_at timestamptz;

create function private.point_of_replaced_device()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select point_id
  from private.point_credentials
  where account_id = (select auth.uid()) and replaced_at > now() - interval '24 hours';
$$;

create or replace function private.create_point_credential(target_point_id uuid)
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
  update private.point_credentials
  set replaced_at = now()
  where account_id = target.auth_user_id;
  if not found then
    delete from auth.users where id = target.auth_user_id;
  end if;
  delete from auth.users
  where id in (
    select account_id from private.point_credentials
    where (point_id = target.id and used_at is null) or replaced_at <= now() - interval '24 hours'
  );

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

create or replace function private.lock_credential()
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
  where c.account_id = (select auth.uid()) and c.replaced_at is null and p.status = 'active'
  for update;

  if credential.account_id is null then
    raise exception 'this account is not a credential' using errcode = 'insufficient_privilege';
  end if;
  if credential.used_at is not null and not private.is_connected_device() then
    raise exception 'another device already used this credential' using errcode = 'insufficient_privilege';
  end if;
  if credential.used_at is null and credential.expires_at < now() then
    raise exception 'this credential has expired' using errcode = 'PT410';
  end if;

  return credential;
end;
$$;

create or replace function private.lock_current_point()
returns public.points
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller public.points;
begin
  select * into caller
  from public.points
  where auth_user_id = (select auth.uid()) or id = private.point_of_replaced_device()
  for update;

  if caller.id is null then
    raise exception 'only a point can send alerts' using errcode = 'insufficient_privilege';
  end if;
  if not private.is_connected_device() then
    raise exception 'another device is connected to this point' using errcode = 'insufficient_privilege';
  end if;
  if caller.status <> 'active' then
    raise exception 'this point is disabled' using errcode = 'insufficient_privilege';
  end if;

  return caller;
end;
$$;

create or replace function public.point_heartbeat()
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
  if caller.auth_user_id is distinct from (select auth.uid()) then
    raise exception 'a new credential replaced this device' using errcode = 'insufficient_privilege';
  end if;

  update public.points p set last_seen_at = now() where p.id = caller.id;

  return query
  select caller.org_id, caller.name, l.location_type = 'vehicle', s.confirmation_preset, now()
  from public.locations l
  join public.organization_settings s on s.org_id = l.org_id
  where l.id = caller.location_id;
end;
$$;

create or replace function private.can_upload_snapshot(object_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.is_connected_device() and exists (
    select 1 from public.points
    where (auth_user_id = (select auth.uid()) or id = private.point_of_replaced_device())
      and status = 'active'
      and object_name ~ (
        '^' || org_id || '/' || id || '/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/[0-9]{1,2}[.]jpg$'
      )
  );
$$;
