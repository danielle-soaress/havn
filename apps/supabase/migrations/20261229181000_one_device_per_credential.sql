alter table private.point_credentials add column session_id uuid;

update private.point_credentials c
set session_id = (
  select s.id
  from auth.sessions s
  where s.user_id = c.account_id
  order by coalesce(s.refreshed_at, s.created_at) desc
  limit 1
)
where c.used_at is not null;

create function private.is_connected_device()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not exists (
    select 1 from private.point_credentials c
    where c.account_id = (select auth.uid())
      and c.session_id is distinct from ((select auth.jwt()) ->> 'session_id')::uuid
  );
$$;

grant execute on function private.is_connected_device() to authenticated;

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
  where c.account_id = (select auth.uid()) and p.status = 'active'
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

create or replace function public.connect_device(node_type text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  credential private.point_credentials := private.lock_credential();
  own_session_id uuid := (auth.jwt() ->> 'session_id')::uuid;
begin
  if credential.used_at is not null then
    return;
  end if;

  update public.points p
  set auth_user_id = credential.account_id,
    node_type = connect_device.node_type,
    last_seen_at = now()
  where p.id = credential.point_id;

  update private.point_credentials
  set used_at = now(), session_id = own_session_id
  where account_id = credential.account_id;

  update auth.users
  set encrypted_password = extensions.crypt(
    encode(extensions.gen_random_bytes(32), 'hex'), extensions.gen_salt('bf')
  )
  where id = credential.account_id;

  delete from auth.sessions where user_id = credential.account_id and id <> own_session_id;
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
  select * into caller from public.points where auth_user_id = (select auth.uid()) for update;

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

create or replace function private.can_upload_snapshot(object_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.is_connected_device() and exists (
    select 1 from public.points
    where auth_user_id = (select auth.uid())
      and status = 'active'
      and object_name ~ (
        '^' || org_id || '/' || id || '/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/[0-9]{1,2}[.]jpg$'
      )
  );
$$;

alter policy "only a point announces that it is online"
  on realtime.messages
  with check (
    extension = 'presence'
    and private.is_connected_device()
    and exists (
      select 1 from public.points p
      where p.auth_user_id = (select auth.uid())
        and p.status = 'active'
        and 'point:' || p.id = (select realtime.topic())
    )
  );
