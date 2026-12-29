begin;

create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(56);

create function pg_temp.sign_in(user_number int) returns void language sql as $$
  select set_config('role', 'authenticated', true), set_config(
    'request.jwt.claims',
    json_build_object('sub', '10000000-0000-4000-8000-00000000000' || user_number, 'role', 'authenticated')::text,
    true
  );
$$;

create function pg_temp.folder(point_number int, signal_number int) returns text language sql as $$
  select '20000000-0000-4000-8000-000000000001/50000000-0000-4000-8000-00000000000' || point_number
    || '/60000000-0000-4000-8000-' || lpad(signal_number::text, 12, '0') || '/';
$$;

create function pg_temp.signal(signal_number int) returns uuid language sql as $$
  select ('60000000-0000-4000-8000-' || lpad(signal_number::text, 12, '0'))::uuid;
$$;

create function pg_temp.submit(
  point_number int, signal_number int, detected_at timestamptz default now(), hand_box jsonb default null
) returns uuid language sql as $$
  select public.submit_alert(
    pg_temp.signal(signal_number), pg_temp.folder(point_number, signal_number) || '1.jpg', repeat('a', 64),
    detected_at, '0.2.0', 'standard', hand_box, -23.5, -46.6, 12
  );
$$;

grant execute on function
  pg_temp.sign_in(int), pg_temp.folder(int, int), pg_temp.signal(int), pg_temp.submit(int, int, timestamptz, jsonb)
to authenticated, anon;

insert into auth.users (id, email)
select ('10000000-0000-4000-8000-00000000000' || n)::uuid, 'user-' || n || '@test.test'
from generate_series(1, 8) as n;

insert into organizations (id, name, status) values
  ('20000000-0000-4000-8000-000000000001', 'First', 'approved'),
  ('20000000-0000-4000-8000-000000000002', 'Second', 'approved');

insert into units (id, org_id, name) values
  ('30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 'North'),
  ('30000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', 'South');

insert into memberships (org_id, unit_id, user_id, role) values
  ('20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'operator'),
  ('20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002', 'operator'),
  ('20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000003', 'operator'),
  ('20000000-0000-4000-8000-000000000002', null, '10000000-0000-4000-8000-000000000004', 'admin');

insert into locations (id, org_id, unit_id, name, location_type) values
  ('40000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', 'Bus', 'vehicle'),
  ('40000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', 'Terminal', 'fixed_site');

insert into points (id, org_id, location_id, auth_user_id, name, status) values
  ('50000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000005', 'Front', 'active'),
  ('50000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000006', 'Rear', 'active'),
  ('50000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000007', 'Gate', 'active'),
  ('50000000-0000-4000-8000-000000000004', '20000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000008', 'Stolen', 'disabled');

insert into storage.objects (bucket_id, name)
select 'snapshots', pg_temp.folder(point_number, signal_number) || file || '.jpg'
from (values (1, 1), (1, 2), (2, 3), (3, 4), (4, 5), (1, 11), (1, 12), (1, 13), (1, 14), (1, 15), (1, 16), (1, 17)) as s (point_number, signal_number),
  generate_series(1, 2) as file;

select is((select count(*)::int from organization_settings where org_id = '20000000-0000-4000-8000-000000000001'), 1, 'a new organization gets its settings');
select throws_ok($$ update organization_settings set alert_repeat_minutes = 5, alert_escalate_minutes = 5 $$, '23514', null, 'the other units are always notified after the unit');
select throws_ok($$ update organization_settings set retention_days = 365 $$, '23514', null, 'a limit cannot leave its range');

select pg_temp.sign_in(1);
select throws_ok($$ select pg_temp.submit(1, 1) $$, '42501', 'only a point can send alerts', 'an operator cannot send alerts');
select pg_temp.sign_in(8);
select throws_ok($$ select pg_temp.submit(4, 5) $$, '42501', 'this point is disabled', 'a disabled point cannot send alerts');

select pg_temp.sign_in(5);
select throws_ok($$ select pg_temp.submit(1, 99) $$, '23514', 'the snapshot was not uploaded', 'an alert needs its image uploaded first');
select throws_ok($$ select pg_temp.submit(2, 3) $$, '23514', 'the snapshot is not in the folder of this signal', 'a point cannot use the image of another point');
select throws_ok($$ select pg_temp.submit(1, 1, now() + interval '1 hour') $$, '23514', 'detected_at is in the future', 'an alert cannot come from the future');
select throws_ok($$ select pg_temp.submit(1, 1, now(), '{"x": 3, "y": 0, "w": 0, "h": 0}') $$, '23514', null, 'the hand box stays inside the frame');
select throws_ok($$ insert into alerts (id, org_id, point_id, trigger_type, rules_version, detected_at) values (gen_random_uuid(), '20000000-0000-4000-8000-000000000001', '50000000-0000-4000-8000-000000000001', 'standard', '1', now()) $$, '42501', null, 'a point cannot write to the table directly');

select is(pg_temp.submit(1, 1, now(), '{"x": 0.2, "y": 0.3, "w": 0.1, "h": 0.1}'), pg_temp.signal(1), 'the alert keeps the id created on the point');
select is(pg_temp.submit(1, 1), pg_temp.signal(1), 'sending the same signal again answers with the same alert');
select is(add_alert_snapshot(pg_temp.signal(1), pg_temp.folder(1, 1) || '2.jpg', repeat('b', 64), now() - interval '2 seconds'), 2::smallint, 'the next image of the burst gets the next number');
select is(add_alert_snapshot(pg_temp.signal(1), pg_temp.folder(1, 1) || '2.jpg', repeat('b', 64), now() - interval '2 seconds'), 2::smallint, 'sending the same image again does not repeat it');
select throws_ok($$ select add_alert_snapshot(pg_temp.signal(1), pg_temp.folder(1, 1) || '3.jpg', repeat('b', 64), now() + interval '40 seconds') $$, '23514', 'the snapshot is not from the burst of this signal', 'a point cannot keep sending images');
select is(pg_temp.submit(1, 2), pg_temp.signal(1), 'a repeated signal joins the open alert');

select pg_temp.sign_in(6);
select throws_ok($$ select add_alert_snapshot(pg_temp.signal(1), pg_temp.folder(2, 3) || '1.jpg', repeat('b', 64), now()) $$, 'PT404', null, 'a point cannot add images to the alert of another point');
select is(pg_temp.submit(2, 3), pg_temp.signal(3), 'another point of the same location opens its own alert');
select pg_temp.sign_in(7);
select is(pg_temp.submit(3, 4), pg_temp.signal(4), 'a point of another location opens its own alert');

select is((select count(*)::int from alerts) + (select count(*)::int from alert_snapshots) + (select count(*)::int from alert_events), 0, 'a point does not read alerts');
select is((select count(*)::int from organization_settings), 1, 'a point reads the settings of its organization');

reset role;
select is((select count(*)::int from alerts), 3, 'three alerts were created');
select results_eq($$ select event_type from alert_events where alert_id = pg_temp.signal(1) order by id $$, array['signal_confirmed', 'signal_repeated'], 'the history keeps both signals');
select is((select count(*)::int from alert_snapshots where alert_id = pg_temp.signal(1)), 3, 'the images of both signals are in the alert');
select is((select latitude from alert_positions where alert_id = pg_temp.signal(1)), -23.5::float8, 'an alert from a vehicle keeps its position');
select is((select latitude from alert_positions where alert_id = pg_temp.signal(4)), null::float8, 'an alert from a fixed place does not keep a position');

select pg_temp.sign_in(1);
select is((select count(*)::int from alerts), 3, 'an operator reads the alerts of their unit');
select is((select count(*)::int from alert_snapshots) + (select count(*)::int from storage.objects), 0, 'an operator does not read images before taking the alert');
select is((select count(*)::int from alert_positions), 0, 'nor its position');
select throws_ok($$ update alerts set status = 'ended' $$, '42501', null, 'the web cannot change alerts directly');
select pg_temp.sign_in(3);
select is((select count(*)::int from alerts), 0, 'an operator of another unit does not read the alert');
select pg_temp.sign_in(4);
select is((select count(*)::int from alerts), 0, 'another organization does not read the alert');
select is((select count(*)::int from alert_positions), 0, 'nor its position');

reset role;
update alerts set status = 'acknowledged', assigned_to = '10000000-0000-4000-8000-000000000001', assigned_at = now() where id = pg_temp.signal(1);
update alerts set org_notified_at = now() where id = pg_temp.signal(4);

select pg_temp.sign_in(1);
select results_eq('select distinct alert_id from alert_snapshots order by 1', array[pg_temp.signal(1), pg_temp.signal(3)], 'whoever handles an alert reads its images and the ones from the same location');
select is((select count(*)::int from storage.objects), 4, 'and only those files');
select results_eq('select alert_id from alert_positions order by 1', array[pg_temp.signal(1), pg_temp.signal(3)], 'and the positions of the same alerts');
select pg_temp.sign_in(2);
select is((select count(*)::int from alerts), 3, 'a colleague still sees the alert on the timeline');
select is((select count(*)::int from alert_snapshots), 0, 'a colleague does not read its images');
select is((select count(*)::int from alert_positions), 0, 'nor its position');
select hasnt_column('public', 'alerts', 'latitude', 'the list of alerts does not carry the position');
select pg_temp.sign_in(3);
select results_eq('select id from alerts', array[pg_temp.signal(4)], 'the other units see an alert after they are notified');
select results_eq('select name from locations', array['Terminal'], 'and where it comes from');

reset role;
select pg_temp.sign_in(5);
select is(pg_temp.submit(1, 17), pg_temp.signal(1), 'a repeated signal joins an alert being handled');
reset role;
select results_eq(
  $$ select status, assigned_to from alerts where id = pg_temp.signal(1) $$,
  $$ values ('acknowledged', '10000000-0000-4000-8000-000000000001'::uuid) $$,
  'and does not take it from its operator'
);

update alerts set
  status = 'pending_close', assigned_to = null, help_called_at = now(), case_id = pg_temp.signal(1),
  detected_at = now() - interval '1 hour', waiting_since = now() - interval '1 hour',
  unit_notified_at = now(), org_notified_at = now()
where id = pg_temp.signal(1);
update alert_positions set latitude = -10 where alert_id = pg_temp.signal(1);
select pg_temp.sign_in(2);
select is((select count(*)::int from alert_snapshots where alert_id = pg_temp.signal(1)), 4, 'an alert that is pending close opens for the unit');

select pg_temp.sign_in(5);
select is(pg_temp.submit(1, 16), pg_temp.signal(1), 'a repeated signal joins an alert that is pending close');
reset role;
select results_eq(
  $$ select status, waiting_since, latitude from alerts join alert_positions on alert_id = id
     where id = pg_temp.signal(1) and num_nulls(assigned_to, help_called_at, case_id, unit_notified_at, org_notified_at) = 5 $$,
  $$ values ('new', now(), -23.5::float8) $$,
  'which is new again, waits from the start and has the latest position'
);
select results_eq(
  $$ select event_type from alert_events where alert_id = pg_temp.signal(1) order by id $$,
  array['signal_confirmed', 'signal_repeated', 'signal_repeated', 'signal_repeated', 'returned_to_unit'],
  'and keeps its history'
);
select pg_temp.sign_in(2);
select is((select count(*)::int from alert_snapshots where alert_id = pg_temp.signal(1)), 0, 'its images wait for someone to take it');

reset role;
update alerts set status = 'ended', ended_at = now() where id = pg_temp.signal(1);
select pg_temp.sign_in(2);
select is((select count(*)::int from alert_snapshots where alert_id = pg_temp.signal(1)), 0, 'an ended alert does not open');
select is((select count(*)::int from alert_positions where alert_id = pg_temp.signal(1)), 0, 'and does not show its position');

select pg_temp.sign_in(5);
select is(pg_temp.submit(1, 11), pg_temp.signal(11), 'a signal after the alert ended opens a new one');
reset role;
do $$
begin
  for n in 11..14 loop
    update alerts set status = 'dismissed' where id = pg_temp.signal(n);
    perform pg_temp.sign_in(5);
    perform pg_temp.submit(1, n + 1) where n < 14;
    perform set_config('role', 'postgres', true);
  end loop;
end;
$$;
select pg_temp.sign_in(5);
select throws_ok($$ select pg_temp.submit(1, 15) $$, 'PT429', null, 'a point cannot open too many alerts in a minute');

select lives_ok($$ insert into storage.objects (bucket_id, name) values ('snapshots', pg_temp.folder(1, 20) || '1.jpg') $$, 'a point uploads to its own folder');
select throws_ok($$ insert into storage.objects (bucket_id, name) values ('snapshots', pg_temp.folder(2, 20) || '1.jpg') $$, '42501', null, 'a point cannot upload to the folder of another point');

reset role;
set local role anon;
select throws_ok($$ select public.submit_alert(gen_random_uuid(), '', '', now(), '', '') $$, '42501', null, 'a visitor cannot send alerts');

select * from finish();
rollback;
