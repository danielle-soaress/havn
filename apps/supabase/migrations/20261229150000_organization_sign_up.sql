alter table public.organizations
  add constraint organizations_name_length check (char_length(name) <= 120);

alter table public.profiles
  add constraint profiles_full_name_length check (char_length(full_name) <= 120);

create function private.create_organization()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  sign_up jsonb := new.raw_user_meta_data;
  new_org_id uuid;
begin
  if not exists (select 1 from pg_catalog.pg_timezone_names where name = sign_up ->> 'time_zone') then
    raise exception 'unknown time zone' using errcode = 'check_violation';
  end if;

  insert into public.organizations (name, status)
  values (btrim(sign_up ->> 'organization_name'), 'pending')
  returning id into new_org_id;

  update public.organization_settings set timezone = sign_up ->> 'time_zone' where org_id = new_org_id;

  insert into public.profiles (id, full_name) values (new.id, btrim(sign_up ->> 'full_name'));

  insert into public.memberships (org_id, user_id, role) values (new_org_id, new.id, 'admin');

  return null;
end;
$$;

create trigger create_organization
  after update of email_confirmed_at on auth.users
  for each row
  when (
    old.email_confirmed_at is null
    and new.email_confirmed_at is not null
    and new.raw_user_meta_data ? 'organization_name'
  )
  execute function private.create_organization();
