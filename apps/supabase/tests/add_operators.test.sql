begin;

create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(27);

create function pg_temp.person(user_number int) returns uuid language sql as $$
  select ('10000000-0000-4000-8000-00000000000' || user_number)::uuid;
$$;

create function pg_temp.organization(org_number int) returns uuid language sql as $$
  select ('20000000-0000-4000-8000-00000000000' || org_number)::uuid;
$$;

create function pg_temp.sign_in(user_number int) returns void language sql as $$
  select set_config('role', 'authenticated', true), set_config(
    'request.jwt.claims', json_build_object('sub', pg_temp.person(user_number), 'role', 'authenticated')::text, true
  );
$$;

create function pg_temp.become_the_server() returns void language sql as $$
  select set_config('role', 'service_role', true), set_config('request.jwt.claims', '{"role": "service_role"}', true);
$$;

grant execute on function
  pg_temp.person(int), pg_temp.organization(int), pg_temp.sign_in(int), pg_temp.become_the_server()
to authenticated, anon, service_role;

insert into auth.users (id, email, encrypted_password, raw_app_meta_data)
select pg_temp.person(n), 'user-' || n || '@test.test', 'hash-' || n,
  case when n between 4 and 6 then jsonb_build_object('organization_id', pg_temp.organization(1)) else '{}'::jsonb end
from generate_series(1, 9) as n;

insert into organizations (id, name, status, is_demo) values
  (pg_temp.organization(1), 'First', 'approved', true),
  (pg_temp.organization(2), 'Second', 'approved', false),
  (pg_temp.organization(3), 'Pending', 'pending', false);

insert into profiles (id, full_name) values (pg_temp.person(1), 'Marina'), (pg_temp.person(2), 'Carlos');

insert into memberships (org_id, user_id, role) values
  (pg_temp.organization(1), pg_temp.person(1), 'admin'),
  (pg_temp.organization(1), pg_temp.person(2), 'operator'),
  (pg_temp.organization(2), pg_temp.person(8), 'admin'),
  (pg_temp.organization(3), pg_temp.person(3), 'admin');

update demo_limits set operators = 3;

select pg_temp.sign_in(1);
select is(managed_organization(), pg_temp.organization(1), 'an admin adds people to their own organization');
select throws_ok(
  $$ select add_operator(pg_temp.organization(1), pg_temp.person(4), 'Ana') $$,
  '42501', null, 'an admin cannot put any account in the organization'
);
select throws_ok(
  $$ select former_operator(pg_temp.organization(1), 'user-4@test.test') $$,
  '42501', null, 'an admin cannot look up accounts'
);

select pg_temp.sign_in(2);
select throws_ok($$ select managed_organization() $$, '42501', null, 'an operator adds nobody');
select is(must_create_password(), false, 'someone who chose a password keeps it');

select pg_temp.sign_in(3);
select throws_ok($$ select managed_organization() $$, '42501', null, 'a pending organization adds nobody');

select set_config('role', 'anon', true), set_config('request.jwt.claims', '{"role": "anon"}', true);
select throws_ok($$ select managed_organization() $$, '42501', null, 'someone who has not signed in adds nobody');
select throws_ok($$ select must_create_password() $$, '42501', null, 'someone who has not signed in has no password to create');

select pg_temp.become_the_server();
select is(
  former_operator(pg_temp.organization(1), 'user-4@test.test'), pg_temp.person(4),
  'an account that the organization opened and that is in no organization can come back'
);
select lives_ok(
  $$ select add_operator(pg_temp.organization(1), pg_temp.person(4), '  Ana ') $$,
  'the server adds an operator'
);
select is(
  former_operator(pg_temp.organization(1), 'user-4@test.test'), null,
  'the account of someone who is in the organization is not free'
);
select is(
  former_operator(pg_temp.organization(2), 'user-5@test.test'), null,
  'another organization cannot take the account'
);
select is(
  former_operator(pg_temp.organization(1), 'user-9@test.test'), null,
  'an account that the organization did not open is not free'
);
select is(
  former_operator(pg_temp.organization(1), ' USER-5@test.test '), pg_temp.person(5),
  'capital letters and spaces around the e-mail do not matter'
);

select pg_temp.sign_in(1);
select results_eq(
  $$ select full_name, email, role, awaiting_first_access from list_operators() $$,
  $$ values
    ('Ana', 'user-4@test.test', 'operator', true),
    ('Carlos', 'user-2@test.test', 'operator', false),
    ('Marina', 'user-1@test.test', 'admin', false) $$,
  'the admin sees who has not entered yet'
);

select pg_temp.sign_in(4);
select is(must_create_password(), true, 'a new operator has to create a password');
select throws_ok($$ select list_operators() $$, '42501', null, 'a new operator is not an admin');
select is((select count(*) from organizations), 1::bigint, 'a new operator belongs to one organization');

reset role;
update auth.users set last_sign_in_at = now() where id = pg_temp.person(4);
select pg_temp.sign_in(4);
select is(must_create_password(), true, 'signing in is not enough');

reset role;
update auth.users set encrypted_password = 'chosen' where id = pg_temp.person(4);
select pg_temp.sign_in(4);
select is(must_create_password(), false, 'creating the password is enough');

select pg_temp.sign_in(1);
select is(
  (select awaiting_first_access from list_operators() where user_id = pg_temp.person(4)), false,
  'the admin sees that the operator entered'
);
select remove_operator(pg_temp.person(4));

select pg_temp.become_the_server();
select lives_ok(
  $$ select add_operator(pg_temp.organization(1), pg_temp.person(4), 'Ana Lima') $$,
  'someone who was removed can come back'
);
select throws_ok(
  $$ select add_operator(pg_temp.organization(1), pg_temp.person(4), 'Ana') $$,
  '23505', null, 'nobody enters twice'
);
select lives_ok(
  $$ select add_operator(pg_temp.organization(1), pg_temp.person(5), 'Bia') $$,
  'the last operator within the limit of the demo enters'
);
select throws_ok(
  $$ select add_operator(pg_temp.organization(1), pg_temp.person(6), 'Caio') $$,
  'PT403', null, 'the demo limit holds for the server too'
);

reset role;
select is(
  (select full_name from profiles where id = pg_temp.person(4)), 'Ana Lima',
  'someone who comes back has the name typed now'
);
select is(
  (select count(*) from private.temporary_passwords where user_id in (pg_temp.person(4), pg_temp.person(6))), 1::bigint,
  'someone who comes back creates a password again, and someone refused does not'
);

select * from finish();
rollback;
