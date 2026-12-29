begin;

create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(17);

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

grant execute on function pg_temp.person(int), pg_temp.sign_in(int) to authenticated;

create temporary table before_sign_up as select count(*) as organizations from organizations;

select pg_temp.sign_up(1, '{"organization_name": "  First  ", "time_zone": "America/Manaus", "full_name": " Ana Souza "}');
select is((select count(*) from organizations), (select organizations from before_sign_up), 'signing up creates nothing before the email is confirmed');

select pg_temp.confirm_email(1);
select results_eq(
  $$ select o.name, o.status, o.is_demo, m.role, m.unit_id from memberships m join organizations o on o.id = m.org_id where m.user_id = pg_temp.person(1) $$,
  $$ values ('First', 'pending', false, 'admin', null::uuid) $$,
  'confirming the email creates a pending organization with its admin'
);
select is((select full_name from profiles where id = pg_temp.person(1)), 'Ana Souza', 'and the profile of the admin');
select is(
  (select s.timezone from organization_settings s join memberships m on m.org_id = s.org_id where m.user_id = pg_temp.person(1)),
  'America/Manaus', 'and keeps the time zone'
);

update auth.users set email_confirmed_at = now() + interval '1 day' where id = pg_temp.person(1);
select is((select count(*)::int from memberships where user_id = pg_temp.person(1)), 1, 'an email is only confirmed once');

select pg_temp.sign_up(2, '{}');
select lives_ok($$ select pg_temp.confirm_email(2) $$, 'an account without an organization can confirm its email');
select is((select count(*)::int from memberships where user_id = pg_temp.person(2)), 0, 'and gets no organization');

select pg_temp.sign_up(3, '{"organization_name": "Third", "time_zone": "Mars/Olympus", "full_name": "Ana"}');
select throws_ok($$ select pg_temp.confirm_email(3) $$, '23514', 'unknown time zone', 'an organization needs a real time zone');
select pg_temp.sign_up(4, jsonb_build_object('organization_name', repeat('a', 121), 'time_zone', 'America/Sao_Paulo', 'full_name', 'Ana'));
select throws_ok($$ select pg_temp.confirm_email(4) $$, '23514', null, 'the name of an organization has a limit');
select pg_temp.sign_up(5, '{"organization_name": "   ", "time_zone": "America/Sao_Paulo", "full_name": "Ana"}');
select throws_ok($$ select pg_temp.confirm_email(5) $$, '23514', null, 'an organization needs a name');
select pg_temp.sign_up(6, '{"organization_name": "Sixth", "time_zone": "America/Sao_Paulo", "full_name": "Ana", "status": "approved", "is_demo": true}');
select pg_temp.confirm_email(6);
select results_eq(
  $$ select o.status, o.is_demo from memberships m join organizations o on o.id = m.org_id where m.user_id = pg_temp.person(6) $$,
  $$ values ('pending', false) $$,
  'nobody approves their own organization while signing up'
);

select pg_temp.sign_in(1);
select results_eq('select name, status from organizations', $$ values ('First', 'pending') $$, 'the admin reads only their organization, and that it is pending');
select throws_ok($$ update organizations set status = 'approved' $$, '42501', null, 'and cannot approve it');
select throws_ok($$ insert into organizations (name, status) values ('Mine', 'approved') $$, '42501', null, 'or create an approved one');
select throws_ok($$ insert into memberships (org_id, user_id, role) select id, pg_temp.person(1), 'admin' from organizations $$, '42501', null, 'or give access to anyone');
select throws_ok($$ select private.create_organization() $$, '42501', null, 'or call the function directly');

reset role;
update organizations set status = 'approved' where name = 'First';
select pg_temp.sign_in(1);
select is((select status from organizations), 'approved', 'the admin sees when Havn approves it');

select * from finish();
rollback;
