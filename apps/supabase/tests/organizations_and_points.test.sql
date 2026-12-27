begin;

create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(24);

insert into auth.users (id, email) values
  ('10000000-0000-4000-8000-000000000001', 'admin@test.test'),
  ('10000000-0000-4000-8000-000000000002', 'north-operator@test.test'),
  ('10000000-0000-4000-8000-000000000003', 'other-admin@test.test'),
  ('10000000-0000-4000-8000-000000000004', 'point@test.test');

insert into profiles (id, full_name) values
  ('10000000-0000-4000-8000-000000000001', 'Admin'),
  ('10000000-0000-4000-8000-000000000002', 'North operator'),
  ('10000000-0000-4000-8000-000000000003', 'Other admin');

insert into organizations (id, name, status) values
  ('20000000-0000-4000-8000-000000000001', 'First', 'approved'),
  ('20000000-0000-4000-8000-000000000002', 'Second', 'approved');

insert into units (id, org_id, parent_id, name) values
  ('30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', null, 'Region');
insert into units (id, org_id, parent_id, name) values
  ('30000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', 'North');
insert into units (id, org_id, parent_id, name) values
  ('30000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000002', 'North line'),
  ('30000000-0000-4000-8000-000000000004', '20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', 'South'),
  ('30000000-0000-4000-8000-000000000005', '20000000-0000-4000-8000-000000000002', null, 'Elsewhere');

insert into memberships (org_id, unit_id, user_id, role) values
  ('20000000-0000-4000-8000-000000000001', null, '10000000-0000-4000-8000-000000000001', 'admin'),
  ('20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002', 'operator'),
  ('20000000-0000-4000-8000-000000000002', null, '10000000-0000-4000-8000-000000000003', 'admin');

insert into locations (id, org_id, unit_id, name, location_type) values
  ('40000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000003', 'North bus', 'vehicle'),
  ('40000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000004', 'South bus', 'vehicle'),
  ('40000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000001', null, 'No unit', 'fixed_site'),
  ('40000000-0000-4000-8000-000000000004', '20000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000005', 'Other site', 'fixed_site');

insert into points (org_id, location_id, auth_user_id, name) values
  ('20000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000004', 'North camera'),
  ('20000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000002', null, 'South camera'),
  ('20000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000003', null, 'No unit camera'),
  ('20000000-0000-4000-8000-000000000002', '40000000-0000-4000-8000-000000000004', null, 'Other camera');

select is(
  (select count(*)::int from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity),
  0, 'every public table has row level security'
);

select throws_ok(
  $$ insert into locations (org_id, unit_id, name, location_type) values ('20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000005', 'Mixed', 'vehicle') $$,
  '23503', null, 'a location cannot use a unit of another organization'
);
select throws_ok(
  $$ insert into locations (org_id, name, location_type, address) values ('20000000-0000-4000-8000-000000000001', 'Home', 'remote', 'Street 1') $$,
  '23514', null, 'a remote location cannot keep an address'
);
select throws_ok(
  $$ insert into units (org_id, parent_id, name) values ('20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', 'NORTH') $$,
  '23505', null, 'two active units under the same parent cannot share a name'
);
select throws_ok(
  $$ update units set parent_id = '30000000-0000-4000-8000-000000000003' where id = '30000000-0000-4000-8000-000000000001' $$,
  '23514', null, 'a unit cannot move into a unit below it'
);

set local role authenticated;

set local request.jwt.claims = '{"sub": "10000000-0000-4000-8000-000000000001", "role": "authenticated"}';
select results_eq('select name from organizations', array['First'], 'an admin reads only their organization');
select results_eq('select name from points order by name', array['No unit camera', 'North camera', 'South camera'], 'an admin reads every point of the organization');
select results_eq('select full_name from profiles order by full_name', array['Admin', 'North operator'], 'an admin reads only their colleagues');
select is((select count(*)::int from memberships), 2, 'an admin reads every membership of the organization');
select throws_ok($$ insert into units (org_id, name) values ('20000000-0000-4000-8000-000000000001', 'New') $$, '42501', null, 'the web cannot insert units');
select throws_ok($$ update points set status = 'disabled' $$, '42501', null, 'the web cannot disable points');
select throws_ok($$ update memberships set role = 'admin' $$, '42501', null, 'the web cannot change roles');
select throws_ok($$ delete from locations $$, '42501', null, 'the web cannot delete locations');

set local request.jwt.claims = '{"sub": "10000000-0000-4000-8000-000000000002", "role": "authenticated"}';
select results_eq('select name from units order by name', array['North', 'North line', 'Region'], 'an operator reads their unit, the ones below and the ones above');
select results_eq('select name from locations', array['North bus'], 'an operator reads only the locations of their units');
select results_eq('select name from points', array['North camera'], 'an operator reads only the points of their units');
select is((select count(*)::int from memberships), 1, 'an operator reads only their own membership');

set local request.jwt.claims = '{"sub": "10000000-0000-4000-8000-000000000003", "role": "authenticated"}';
select results_eq('select name from points', array['Other camera'], 'another organization reads only its own points');

set local request.jwt.claims = '{"sub": "10000000-0000-4000-8000-000000000004", "role": "authenticated"}';
select results_eq('select name from points', array['North camera'], 'a point reads only itself');
select is((select count(*)::int from locations) + (select count(*)::int from organizations) + (select count(*)::int from profiles), 0, 'a point reads nothing else');

set local role anon;
set local request.jwt.claims = '{"role": "anon"}';
select throws_ok('select * from organizations', '42501', null, 'a visitor cannot read organizations');
select throws_ok('select * from points', '42501', null, 'a visitor cannot read points');

reset role;
update units set parent_id = '30000000-0000-4000-8000-000000000004' where id = '30000000-0000-4000-8000-000000000002';
set local role authenticated;
set local request.jwt.claims = '{"sub": "10000000-0000-4000-8000-000000000002", "role": "authenticated"}';
select results_eq('select name from locations', array['North bus'], 'moving a unit keeps the locations below it');
select results_eq('select name from units order by name', array['North', 'North line', 'Region', 'South'], 'moving a unit updates the units above it');

select * from finish();
rollback;
