begin;

create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(45);

create function pg_temp.sign_in(user_number int) returns void language sql as $$
  select set_config('role', 'authenticated', true), set_config(
    'request.jwt.claims',
    json_build_object('sub', '10000000-0000-4000-8000-00000000000' || user_number, 'role', 'authenticated')::text,
    true
  );
$$;

create function pg_temp.person(user_number int) returns uuid language sql as $$
  select ('10000000-0000-4000-8000-00000000000' || user_number)::uuid;
$$;

create function pg_temp.alert(alert_number int) returns uuid language sql as $$
  select ('60000000-0000-4000-8000-00000000000' || alert_number)::uuid;
$$;

create function pg_temp.last_request() returns uuid language sql security definer as $$
  select (payload ->> 'request_id')::uuid from public.alert_events
  where event_type = 'snapshot_requested' order by id desc limit 1;
$$;

create function pg_temp.request_path(point_number int) returns text language sql as $$
  select '20000000-0000-4000-8000-000000000001/50000000-0000-4000-8000-00000000000' || point_number
    || '/' || pg_temp.last_request() || '/1.jpg';
$$;

create function pg_temp.history(alert_number int) returns text[] language sql security definer as $$
  select array_agg(event_type order by id) from public.alert_events where alert_id = pg_temp.alert(alert_number);
$$;

grant execute on function
  pg_temp.sign_in(int), pg_temp.person(int), pg_temp.alert(int), pg_temp.last_request(), pg_temp.request_path(int),
  pg_temp.history(int)
to authenticated, anon;

insert into auth.users (id, email)
select pg_temp.person(n), 'user-' || n || '@test.test' from generate_series(1, 7) as n;

insert into organizations (id, name, status) values ('20000000-0000-4000-8000-000000000001', 'First', 'approved');

insert into units (id, org_id, name) values
  ('30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 'North'),
  ('30000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', 'South');

insert into memberships (org_id, unit_id, user_id, role) values
  ('20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', pg_temp.person(1), 'operator'),
  ('20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', pg_temp.person(2), 'operator'),
  ('20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000002', pg_temp.person(3), 'operator');

insert into locations (id, org_id, unit_id, name, location_type) values
  ('40000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', 'Bus', 'vehicle'),
  ('40000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', 'Terminal', 'fixed_site');

insert into points (id, org_id, location_id, auth_user_id, name) values
  ('50000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000001', pg_temp.person(5), 'Front'),
  ('50000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000001', pg_temp.person(6), 'Rear'),
  ('50000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000002', pg_temp.person(7), 'Gate');

insert into alerts (id, org_id, point_id, trigger_type, rules_version, detected_at, created_at)
select pg_temp.alert(n), '20000000-0000-4000-8000-000000000001', ('50000000-0000-4000-8000-00000000000' || n)::uuid,
  'standard', '0.2.0', now(), now() + n * interval '1 second'
from generate_series(1, 3) as n;

select pg_temp.sign_in(5);
select throws_ok($$ select take_alert(pg_temp.alert(1)) $$, '42501', 'only an operator can handle alerts', 'a point cannot take an alert');
select pg_temp.sign_in(3);
select throws_ok($$ select take_alert(pg_temp.alert(1)) $$, 'PT404', null, 'an operator cannot take an alert they do not see');

select pg_temp.sign_in(1);
select is((take_alert(pg_temp.alert(1))).assigned_to, pg_temp.person(1), 'the first operator takes the alert');
select pg_temp.sign_in(2);
select is((take_alert(pg_temp.alert(1))).assigned_to, pg_temp.person(1), 'the second one gets who is already handling it');
select is(pg_temp.history(1), array['acknowledged', 'snapshots_viewed'], 'only the first one is in the history');
select throws_ok($$ select finish_case(pg_temp.alert(1), 'ended') $$, 'PT409', 'you are not handling this alert', 'a colleague cannot end the alert');
select throws_ok($$ select record_emergency_call(pg_temp.alert(1), '190') $$, 'PT409', null, 'a colleague cannot record a call');
select throws_ok($$ select request_snapshot(pg_temp.alert(1)) $$, 'PT409', null, 'a colleague cannot request an image');

select pg_temp.sign_in(1);
select throws_ok($$ select take_alert(pg_temp.alert(3)) $$, 'PT409', 'you are already handling a case', 'an operator handles one case at a time');
select throws_ok($$ select * from mark_as_same_case(pg_temp.alert(3)) $$, 'PT409', 'only alerts from the same location can share a case', 'an alert from another location cannot join');
select throws_ok($$ select record_snapshots_viewed(pg_temp.alert(3)) $$, '42501', null, 'an alert from another location does not open');
select lives_ok($$ select record_snapshots_viewed(pg_temp.alert(2)) $$, 'another camera of the location opens for checking');
select is((select status from alerts where id = pg_temp.alert(2)), 'new', 'and checking does not take it');
select throws_ok($$ select * from mark_as_another_case(pg_temp.alert(1)) $$, 'PT409', 'this case has a single alert', 'a single alert cannot be split');
select results_eq(
  $$ select id, status, case_id, assigned_to from mark_as_same_case(pg_temp.alert(2)) order by id $$,
  $$ values (pg_temp.alert(1), 'acknowledged', pg_temp.alert(1), pg_temp.person(1)), (pg_temp.alert(2), 'acknowledged', pg_temp.alert(1), pg_temp.person(1)) $$,
  'joining puts both alerts in the same case'
);
select throws_ok($$ select * from keep_handling_case(pg_temp.alert(1)) $$, 'PT409', null, 'before calling for help, only calling or ending keeps the alert');
select throws_ok($$ select * from record_emergency_call(pg_temp.alert(1), '911') $$, '23514', null, 'only the emergency numbers on the screen are recorded');
select is((select count(help_called_at)::int from record_emergency_call(pg_temp.alert(2), '190')), 2, 'a call counts for the whole case');
select lives_ok($$ select * from keep_handling_case(pg_temp.alert(1)) $$, 'after calling, the operator can say they are still handling it');

select results_eq(
  $$ select status, num_nulls(case_id, assigned_to, assigned_at, help_called_at, confirmed_at) from mark_as_another_case(pg_temp.alert(2)) where id = pg_temp.alert(2) $$,
  $$ values ('new', 5) $$,
  'an alert that leaves the case waits as a new one'
);
select is((select status from alerts where id = pg_temp.alert(1)), 'acknowledged', 'and the other stays with the operator');
select is(pg_temp.history(2), array['snapshots_viewed', 'acknowledged', 'police_called', 'case_split', 'returned_to_unit'], 'its history is kept');
select is(pg_temp.history(1), array['acknowledged', 'snapshots_viewed', 'case_joined', 'police_called', 'case_split'], 'and so is the history of the case');

select isnt(request_snapshot(pg_temp.alert(1)), null, 'the operator requests a new image');
select throws_ok($$ select request_snapshot(pg_temp.alert(1)) $$, 'PT409', 'the camera is still answering the last request', 'one request at a time');
select pg_temp.sign_in(6);
select is((select count(*)::int from alert_events), 0, 'another point does not read the request');
select throws_ok($$ select send_requested_snapshot(pg_temp.last_request(), pg_temp.request_path(2), repeat('a', 64), now()) $$, 'PT404', null, 'and cannot answer it');
select pg_temp.sign_in(5);
select results_eq('select event_type from alert_events', array['snapshot_requested'], 'the point reads only the request');
select throws_ok($$ select send_requested_snapshot(gen_random_uuid(), pg_temp.request_path(1), repeat('a', 64), now()) $$, 'PT404', null, 'a point cannot send an image nobody requested');
select lives_ok($$ insert into storage.objects (bucket_id, name) values ('snapshots', pg_temp.request_path(1)) $$, 'the point uploads the image');
select is(send_requested_snapshot(pg_temp.last_request(), pg_temp.request_path(1), repeat('a', 64), now()), 1::smallint, 'and answers the request');
select is(send_requested_snapshot(pg_temp.last_request(), pg_temp.request_path(1), repeat('a', 64), now()), 1::smallint, 'answering again does not repeat the image');
reset role;
update organization_settings set extra_snapshots_max = 1;
select pg_temp.sign_in(1);
select throws_ok($$ select request_snapshot(pg_temp.alert(1)) $$, 'PT409', 'this alert already has every extra image', 'the organization limits the extra images');

select results_eq(
  $$ select status, assigned_to, help_called_at is not null from leave_case_open() $$,
  $$ values ('pending_close', null::uuid, true) $$,
  'leaving after calling for help makes the alert pending close'
);
select is((select count(*)::int from leave_case_open()), 0, 'leaving with nothing in hands does nothing');

select pg_temp.sign_in(2);
select take_alert(pg_temp.alert(1));
select * from mark_as_same_case(pg_temp.alert(2));
select * from leave_case_open();
select pg_temp.sign_in(1);
select take_alert(pg_temp.alert(2));
select is((select count(*)::int from alerts where status = 'acknowledged' and assigned_to = pg_temp.person(1)), 2, 'taking a case that is pending close takes all its alerts');
select throws_ok($$ select * from finish_case(pg_temp.alert(1), 'deleted') $$, '23514', null, 'a case only ends as handled or false alarm');
select is((select count(ended_at)::int from finish_case(pg_temp.alert(1), 'ended')), 2, 'ending the case ends all its alerts');
select is((take_alert(pg_temp.alert(1))).status, 'ended', 'an ended alert cannot be taken again');

select take_alert(pg_temp.alert(3));
select results_eq(
  $$ select status, num_nulls(assigned_to, assigned_at) from leave_case_open() $$,
  $$ values ('new', 2) $$,
  'leaving without calling for help returns the alert to the unit'
);
select is(pg_temp.history(3), array['acknowledged', 'snapshots_viewed', 'operator_left', 'returned_to_unit'], 'with its history');

reset role;
update alerts set org_notified_at = now() where id = pg_temp.alert(3);
select pg_temp.sign_in(3);
select is((take_alert(pg_temp.alert(3))).assigned_to, pg_temp.person(3), 'after the notice, an operator of another unit takes the alert');
select request_snapshot(pg_temp.alert(3));
reset role;
insert into storage.objects (bucket_id, name) values ('snapshots', pg_temp.request_path(3));
update alert_events set recorded_at = now() - interval '2 minutes' where payload ->> 'request_id' = pg_temp.last_request()::text;
select pg_temp.sign_in(7);
select throws_ok($$ select send_requested_snapshot(pg_temp.last_request(), pg_temp.request_path(3), repeat('a', 64), now()) $$, 'PT409', 'this request is no longer open', 'a point cannot answer an old request');
select throws_ok($$ update alert_events set event_type = 'ended' $$, '42501', null, 'nobody rewrites the history');

reset role;
set local role anon;
select throws_ok($$ select public.take_alert(gen_random_uuid()) $$, '42501', null, 'a visitor cannot take alerts');

select * from finish();
rollback;
