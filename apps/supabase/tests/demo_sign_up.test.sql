begin;

create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(14);

create function pg_temp.person(user_number int) returns uuid language sql as $$
  select ('10000000-0000-4000-8000-00000000000' || user_number)::uuid;
$$;

create function pg_temp.sign_in(user_number int) returns void language sql as $$
  select set_config('role', 'authenticated', true), set_config(
    'request.jwt.claims',
    json_build_object('sub', pg_temp.person(user_number), 'role', 'authenticated')::text,
    true
  );
$$;

create function pg_temp.sign_up(user_number int, sign_up jsonb) returns void language sql as $$
  insert into auth.users (id, email, raw_user_meta_data)
  values (pg_temp.person(user_number), 'user-' || user_number || '@test.test', sign_up);
$$;

create function pg_temp.confirm_email(user_number int) returns void language sql as $$
  update auth.users set email_confirmed_at = now() where id = pg_temp.person(user_number);
$$;

create function pg_temp.organizations_of(user_number int)
returns table (name text, status text, is_demo boolean, role text, unit_id uuid) language sql as $$
  select o.name, o.status, o.is_demo, m.role, m.unit_id
  from memberships m join organizations o on o.id = m.org_id
  where m.user_id = pg_temp.person(user_number);
$$;

grant execute on function pg_temp.person(int), pg_temp.sign_in(int) to authenticated;

create temporary table before_sign_up as select count(*) as organizations from organizations;

select pg_temp.sign_up(1, '{"demo_account": true, "full_name": " Ana Souza "}');
select is((select count(*) from organizations), (select organizations from before_sign_up), 'signing up creates nothing before the email is confirmed');

select pg_temp.confirm_email(1);
select results_eq(
  $$ select * from pg_temp.organizations_of(1) $$,
  $$ values ('Conta de demonstração', 'approved', true, 'admin', null::uuid) $$,
  'confirming the email creates a demo account that is ready to use, with its admin'
);
select is((select full_name from profiles where id = pg_temp.person(1)), 'Ana Souza', 'and the profile of the admin');

update auth.users set email_confirmed_at = now() + interval '1 day' where id = pg_temp.person(1);
select is((select count(*)::int from pg_temp.organizations_of(1)), 1, 'an email is only confirmed once');

select pg_temp.sign_up(2, '{"demo_account": true, "full_name": "Bia"}');
select pg_temp.confirm_email(2);
select isnt(
  (select org_id from memberships where user_id = pg_temp.person(1)),
  (select org_id from memberships where user_id = pg_temp.person(2)),
  'each visitor gets a demo account of their own'
);

select pg_temp.sign_up(3, '{"demo_account": true, "organization_name": "Third", "time_zone": "America/Sao_Paulo", "full_name": "Ana"}');
select pg_temp.confirm_email(3);
select results_eq(
  $$ select name, status, is_demo from pg_temp.organizations_of(3) $$,
  $$ values ('Third', 'pending', false) $$,
  'asking for both only requests the organization'
);

select pg_temp.sign_up(4, '{"demo_account": false, "full_name": "Ana"}');
select pg_temp.confirm_email(4);
select is_empty($$ select * from pg_temp.organizations_of(4) $$, 'who did not ask for a demo account gets none');

select pg_temp.sign_up(5, '{"demo_account": true, "full_name": "   "}');
select throws_ok($$ select pg_temp.confirm_email(5) $$, '23514', null, 'a demo account needs the name of the person');

select pg_temp.sign_in(1);
select results_eq(
  'select name, status, is_demo from organizations',
  $$ values ('Conta de demonstração', 'approved', true) $$,
  'the visitor reads only their own demo account'
);
select is((select count(*)::int from memberships), 1, 'and only their own access');
select is((select count(*)::int from points), 0, 'and no point of another organization');
select throws_ok($$ update organizations set is_demo = false $$, '42501', null, 'and cannot turn it into a real organization');
select throws_ok($$ select private.create_demo_account() $$, '42501', null, 'or call the function directly');

reset role;
select throws_ok(
  $$ insert into units (org_id, name)
     select m.org_id, 'Unit ' || n
     from memberships m, generate_series(1, (select units + 1 from demo_limits)) n
     where m.user_id = pg_temp.person(1) $$,
  'PT403', null, 'the limits of the demo account are valid from the start'
);

select * from finish();
rollback;
