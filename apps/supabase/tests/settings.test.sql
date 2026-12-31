begin;

create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(45);

create function pg_temp.person(user_number int) returns uuid language sql as $$
  select ('10000000-0000-4000-8000-00000000000' || user_number)::uuid;
$$;

create function pg_temp.sign_in(user_number int) returns void language sql as $$
  select set_config('role', 'authenticated', true), set_config(
    'request.jwt.claims', json_build_object('sub', pg_temp.person(user_number), 'role', 'authenticated')::text, true
  );
$$;

create function pg_temp.alert(alert_number int) returns uuid language sql as $$
  select ('60000000-0000-4000-8000-00000000000' || alert_number)::uuid;
$$;

create function pg_temp.save_limits(unit_minutes int, others_minutes int, days int default 30) returns void language sql as $$
  select public.save_alert_settings('repetitions', unit_minutes, others_minutes, 12, 3, 6, 30, 4, days);
$$;

create function pg_temp.history(alert_number int) returns text[] language sql security definer as $$
  select array_agg(event_type order by id) from public.alert_events where alert_id = pg_temp.alert(alert_number);
$$;

grant execute on function
  pg_temp.person(int), pg_temp.sign_in(int), pg_temp.alert(int), pg_temp.save_limits(int, int, int), pg_temp.history(int)
to authenticated, anon;

insert into auth.users (id, email)
select pg_temp.person(n), 'user-' || n || '@test.test' from generate_series(1, 9) as n;

insert into organizations (id, name, status, is_demo) values
  ('20000000-0000-4000-8000-000000000001', 'First', 'approved', true),
  ('20000000-0000-4000-8000-000000000002', 'Second', 'approved', false),
  ('20000000-0000-4000-8000-000000000003', 'Pending', 'pending', false);

insert into units (id, org_id, name) values
  ('30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 'North'),
  ('30000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', 'South');

insert into profiles (id, full_name) values
  (pg_temp.person(1), 'Marina'), (pg_temp.person(2), 'Carlos'), (pg_temp.person(3), 'Rafael'),
  (pg_temp.person(4), 'bia'), (pg_temp.person(6), 'Other');

insert into memberships (org_id, unit_id, user_id, role) values
  ('20000000-0000-4000-8000-000000000001', null, pg_temp.person(1), 'admin'),
  ('20000000-0000-4000-8000-000000000001', null, pg_temp.person(2), 'admin'),
  ('20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', pg_temp.person(3), 'operator'),
  ('20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000002', pg_temp.person(3), 'operator'),
  ('20000000-0000-4000-8000-000000000001', null, pg_temp.person(4), 'operator'),
  ('20000000-0000-4000-8000-000000000002', null, pg_temp.person(5), 'admin'),
  ('20000000-0000-4000-8000-000000000002', null, pg_temp.person(6), 'operator'),
  ('20000000-0000-4000-8000-000000000003', null, pg_temp.person(7), 'admin');

insert into locations (id, org_id, unit_id, name, location_type) values
  ('40000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', 'Bus', 'vehicle');

insert into points (id, org_id, location_id, name, auth_user_id) values
  ('50000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000001', 'Front', pg_temp.person(8)),
  ('50000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000001', 'Rear', pg_temp.person(9));

insert into alerts (id, org_id, point_id, trigger_type, rules_version, detected_at, created_at)
select pg_temp.alert(n), '20000000-0000-4000-8000-000000000001', ('50000000-0000-4000-8000-00000000000' || n)::uuid,
  'standard', '0.2.0', now(), now() + n * interval '1 second'
from generate_series(1, 2) as n;

select pg_temp.sign_in(1);
select lives_ok(
  $$ select save_organization('  Metro Line ', 'America/Manaus', '{"vehicle": "Train"}') $$,
  'an admin saves the organization'
);
select results_eq(
  $$ select o.name, s.timezone, s.display_labels, s.updated_by
     from organizations o join organization_settings s on s.org_id = o.id $$,
  $$ values ('Metro Line', 'America/Manaus', '{"vehicle": "Train"}'::jsonb, pg_temp.person(1)) $$,
  'and reads what was saved, without spaces around the name'
);
select throws_ok($$ select save_organization('  ', 'America/Manaus', '{}') $$, '23514', null, 'the organization needs a name');
select throws_ok($$ select save_organization(repeat('a', 121), 'America/Manaus', '{}') $$, '23514', null, 'the name has a maximum length');
select throws_ok($$ select save_organization('Metro', 'Mars/Base', '{}') $$, '23514', null, 'the time zone has to exist');
select throws_ok($$ select save_organization('Metro', null, '{}') $$, '23514', null, 'and cannot be empty');
select throws_ok($$ select save_organization('Metro', 'America/Manaus', '{"vehicle": " "}') $$, '23514', null, 'a level cannot have a blank name');
select throws_ok(
  $$ select save_organization('Metro', 'America/Manaus', jsonb_build_object('vehicle', repeat('a', 25))) $$,
  '23514', null, 'or a name that is too long'
);
select throws_ok($$ select save_organization('Metro', 'America/Manaus', '{"vehicle": 7}') $$, '23514', null, 'or a name that is not a text');
select throws_ok($$ select save_organization('Metro', 'America/Manaus', '{"planet": "Mars"}') $$, '23514', null, 'an unknown level is refused');
select throws_ok($$ select save_organization('Metro', 'America/Manaus', '[]') $$, '23514', null, 'and so is a list');
select is((select name from organizations), 'Metro Line', 'a refused change saves nothing');

select lives_ok($$ select pg_temp.save_limits(4, 7) $$, 'an admin saves the alert settings');
select results_eq(
  $$ select confirmation_preset, alert_repeat_minutes, alert_escalate_minutes, alert_resolve_minutes, operator_offline_minutes,
       late_alert_minutes, retry_window_hours, extra_snapshots_max, retention_days
     from organization_settings $$,
  $$ values ('repetitions', 4, 7, 12, 3, 6, 30, 4, 30) $$,
  'and each value goes to its own column'
);
select throws_ok($$ select pg_temp.save_limits(4, 4) $$, '23514', null, 'the other units are only warned after the unit itself');
select throws_ok($$ select pg_temp.save_limits(4, 7, 91) $$, '23514', null, 'a limit stays inside its range');
select throws_ok($$ select pg_temp.save_limits(4, null) $$, '23502', null, 'a limit cannot be empty');

select throws_ok($$ update organizations set name = 'Mine' $$, '42501', null, 'the tables cannot be changed directly');
select throws_ok($$ update organization_settings set retention_days = 90 $$, '42501', null, 'nor the settings');
select throws_ok($$ delete from memberships $$, '42501', null, 'nor the people');

select results_eq(
  $$ select user_id, full_name, email, role from list_operators() $$,
  $$ values
    (pg_temp.person(4), 'bia', 'user-4@test.test', 'operator'),
    (pg_temp.person(2), 'Carlos', 'user-2@test.test', 'admin'),
    (pg_temp.person(1), 'Marina', 'user-1@test.test', 'admin'),
    (pg_temp.person(3), 'Rafael', 'user-3@test.test', 'operator') $$,
  'an admin sees everyone in the organization once, themselves included'
);

select throws_ok($$ select remove_operator(pg_temp.person(1)) $$, '42501', null, 'an admin cannot remove themselves');
select throws_ok($$ select remove_operator(pg_temp.person(2)) $$, '42501', null, 'or another admin');
select throws_ok($$ select remove_operator(pg_temp.person(6)) $$, 'PT404', null, 'or someone from another organization');
select throws_ok($$ select remove_operator(null) $$, 'PT404', null, 'or nobody');

select pg_temp.sign_in(3);
select throws_ok($$ select save_organization('Mine', 'America/Manaus', '{}') $$, '42501', null, 'an operator does not change the organization');
select throws_ok($$ select pg_temp.save_limits(4, 7) $$, '42501', null, 'or the alert settings');
select throws_ok($$ select list_operators() $$, '42501', null, 'or list the people');
select throws_ok($$ select remove_operator(pg_temp.person(4)) $$, '42501', null, 'or remove a colleague');
select is((select alert_resolve_minutes from organization_settings), 12, 'but reads the limits that apply to them');

select take_alert(pg_temp.alert(1));
select mark_as_same_case(pg_temp.alert(2));
select mark_as_another_case(pg_temp.alert(2));
select record_emergency_call(pg_temp.alert(1), '190');
select pg_temp.sign_in(4);
select take_alert(pg_temp.alert(2));

select pg_temp.sign_in(1);
select lives_ok($$ select remove_operator(pg_temp.person(3)) $$, 'an admin removes an operator');
select is((select count(*)::int from list_operators() where user_id = pg_temp.person(3)), 0, 'who leaves every unit at once');
select results_eq(
  $$ select status, assigned_to from alerts where id = pg_temp.alert(1) $$,
  $$ values ('pending_close', null::uuid) $$,
  'the alert they called help for waits for someone to close it'
);
select is((select full_name from profiles where id = pg_temp.person(3)), 'Rafael', 'and the history still says their name');
select lives_ok($$ select remove_operator(pg_temp.person(4)) $$, 'an operator who has not called for help is removed too');
select results_eq(
  $$ select status, assigned_to from alerts where id = pg_temp.alert(2) $$,
  $$ values ('new', null::uuid) $$,
  'and their alert goes back to the unit'
);
select is((pg_temp.history(2))[array_length(pg_temp.history(2), 1) - 1], 'operator_left', 'the history says that they left');
select throws_ok($$ select remove_operator(pg_temp.person(3)) $$, 'PT404', null, 'nobody is removed twice');

select pg_temp.sign_in(3);
select is((select count(*)::int from alerts), 0, 'who was removed sees no alert');
select is((select count(*)::int from organizations), 0, 'nor the organization');
select throws_ok($$ select take_alert(pg_temp.alert(2)) $$, '42501', null, 'and cannot take one');

select pg_temp.sign_in(5);
select is((select name from organizations), 'Second', 'another organization keeps its own name');
select is((select alert_repeat_minutes from organization_settings), 3, 'and its own limits');
select is((select count(*)::int from profiles where id = pg_temp.person(3)), 0, 'and does not read the names of the others');

select pg_temp.sign_in(7);
select throws_ok($$ select save_organization('Mine', 'America/Manaus', '{}') $$, '42501', null, 'an organization that was not approved changes nothing');

select * from finish();
rollback;
