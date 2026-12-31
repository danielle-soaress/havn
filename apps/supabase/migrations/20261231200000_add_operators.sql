create table private.temporary_passwords (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create function private.forget_temporary_password()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from private.temporary_passwords where user_id = new.id;
  return null;
end;
$$;

create trigger forget_temporary_password
  after update of encrypted_password on auth.users
  for each row
  when (old.encrypted_password is distinct from new.encrypted_password)
  execute function private.forget_temporary_password();

create function public.must_create_password()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from private.temporary_passwords where user_id = (select auth.uid()));
$$;

create function public.managed_organization()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select private.own_organization();
$$;

create function public.former_operator(organization_id uuid, operator_email text)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select u.id
  from auth.users u
  where u.email = lower(btrim(operator_email))
    and u.raw_app_meta_data ->> 'organization_id' = former_operator.organization_id::text
    and not exists (select 1 from public.memberships m where m.user_id = u.id);
$$;

create function public.add_operator(organization_id uuid, operator_id uuid, operator_name text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.memberships (org_id, user_id, role)
  values (add_operator.organization_id, add_operator.operator_id, 'operator');

  insert into public.profiles (id, full_name)
  values (add_operator.operator_id, btrim(operator_name))
  on conflict (id) do update set full_name = excluded.full_name;

  insert into private.temporary_passwords (user_id) values (add_operator.operator_id);
end;
$$;

drop function public.list_operators();

create function public.list_operators()
returns table (user_id uuid, full_name text, email text, role text, awaiting_first_access boolean)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  own_org_id uuid := private.own_organization();
begin
  return query
  select u.id, coalesce(p.full_name, u.email::text), u.email::text,
    case when bool_or(m.role = 'admin') then 'admin' else 'operator' end,
    exists (select 1 from private.temporary_passwords t where t.user_id = u.id)
  from public.memberships m
  join auth.users u on u.id = m.user_id
  left join public.profiles p on p.id = m.user_id
  where m.org_id = own_org_id
  group by u.id, p.full_name, u.email
  order by lower(coalesce(p.full_name, u.email::text)), u.id;
end;
$$;

grant execute on function
  public.must_create_password(),
  public.managed_organization(),
  public.list_operators()
to authenticated;

revoke execute on function
  public.former_operator(uuid, text),
  public.add_operator(uuid, uuid, text)
from public, anon, authenticated;

grant execute on function
  public.former_operator(uuid, text),
  public.add_operator(uuid, uuid, text)
to service_role;
