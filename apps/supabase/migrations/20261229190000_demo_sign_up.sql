create function private.create_demo_account()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_org_id uuid;
begin
  insert into public.organizations (name, status, is_demo)
  values ('Conta de demonstração', 'approved', true)
  returning id into new_org_id;

  insert into public.profiles (id, full_name) values (new.id, btrim(new.raw_user_meta_data ->> 'full_name'));

  insert into public.memberships (org_id, user_id, role) values (new_org_id, new.id, 'admin');

  return null;
end;
$$;

create trigger create_demo_account
  after update of email_confirmed_at on auth.users
  for each row
  when (
    old.email_confirmed_at is null
    and new.email_confirmed_at is not null
    and new.raw_user_meta_data @> '{"demo_account": true}'
    and not new.raw_user_meta_data ? 'organization_name'
  )
  execute function private.create_demo_account();
