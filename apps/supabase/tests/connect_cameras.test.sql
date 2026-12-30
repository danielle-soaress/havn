begin;

create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(60);

create function pg_temp.sign_in(account_id uuid, session_id uuid default '70000000-0000-4000-8000-000000000001')
returns void language sql as $$
  select set_config('role', 'authenticated', true), set_config(
    'request.jwt.claims',
    json_build_object('sub', account_id, 'role', 'authenticated', 'session_id', session_id)::text, true
  );
$$;

create function pg_temp.account_of(credential text) returns uuid language sql as $$
  select id from auth.users where email = lower(substr(credential, 7, 12)) || '@points.havn.invalid';
$$;

create function pg_temp.opens(credential text) returns boolean language sql as $$
  select exists (
    select 1 from auth.users
    where id = pg_temp.account_of(credential)
      and encrypted_password = extensions.crypt(substr(credential, 19), encrypted_password)
  );
$$;

insert into auth.users (id, email) values
  ('10000000-0000-4000-8000-000000000001', 'admin@test.test'),
  ('10000000-0000-4000-8000-000000000002', 'south-operator@test.test'),
  ('10000000-0000-4000-8000-000000000003', 'gate@test.test');

insert into organizations (id, name, status) values
  ('20000000-0000-4000-8000-000000000001', 'First', 'approved');

insert into units (id, org_id, name) values
  ('30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 'North'),
  ('30000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', 'South');

insert into memberships (org_id, unit_id, user_id, role) values
  ('20000000-0000-4000-8000-000000000001', null, '10000000-0000-4000-8000-000000000001', 'admin'),
  ('20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002', 'operator');

insert into locations (id, org_id, unit_id, name, location_type) values
  ('40000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', 'Bus', 'vehicle'),
  ('40000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', 'Terminal', 'fixed_site');

insert into points (id, org_id, location_id, auth_user_id, name, status) values
  ('50000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000001', null, 'Front', 'active'),
  ('50000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000001', null, 'Rear', 'active'),
  ('50000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000003', 'Gate', 'active'),
  ('50000000-0000-4000-8000-000000000004', '20000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000002', null, 'Stolen', 'disabled');

create temporary table credentials (name text primary key, credential text, account_id uuid);
grant select on credentials to authenticated;

create function pg_temp.create_credential(credential_name text, point_number int) returns void language sql as $$
  with created as (
    select private.create_point_credential(('50000000-0000-4000-8000-00000000000' || point_number)::uuid) as credential
  )
  insert into credentials (name, credential) select credential_name, credential from created;
  update credentials set account_id = pg_temp.account_of(credential) where name = credential_name;
$$;

create function pg_temp.account(credential_name text) returns uuid language sql as $$
  select account_id from credentials where name = credential_name;
$$;

grant execute on function pg_temp.sign_in(uuid, uuid), pg_temp.account(text) to authenticated;

select pg_temp.create_credential('front', 1);
select matches((select credential from credentials where name = 'front'), '^hv_pt_[0-9A-F]{44}$', 'a credential starts with hv_pt_ and is hard to guess');
select ok((select pg_temp.opens(credential) from credentials where name = 'front'), 'it signs in to a new account');
select is((select auth_user_id from points where name = 'Front'), null, 'which does not belong to the camera yet');
select throws_ok($$ select private.create_point_credential('50000000-0000-4000-8000-000000000004') $$, 'PT409', 'this point is disabled', 'a disabled camera gets no credential');
select throws_ok($$ select private.create_point_credential('50000000-0000-4000-8000-000000000099') $$, 'PT404', null, 'a camera that does not exist gets no credential');

insert into auth.sessions (id, user_id) values
  ('70000000-0000-4000-8000-000000000001', pg_temp.account('front')),
  ('70000000-0000-4000-8000-000000000002', pg_temp.account('front'));

select pg_temp.sign_in(pg_temp.account('front'));
select throws_ok($$ select private.create_point_credential('50000000-0000-4000-8000-000000000001') $$, '42501', null, 'nobody creates a credential from the web yet');
select is((select count(*)::int from points) + (select count(*)::int from locations), 0, 'before connecting, the account reads nothing');
select throws_ok($$ select point_heartbeat() $$, '42501', 'only a point can send alerts', 'and does not act for the camera');
select results_eq(
  'select * from check_credential()',
  $$ values ('50000000-0000-4000-8000-000000000001'::uuid, 'Front', 'Bus') $$,
  'checking the credential says which camera it is'
);
select lives_ok($$ select check_credential() $$, 'checking does not use it');

select lives_ok($$ select connect_device('web') $$, 'confirming connects the device');
select results_eq('select name from points', array['Front'], 'the device reads its own camera');
select is((select count(*)::int from locations), 0, 'but not its location');
select lives_ok($$ select connect_device('web') $$, 'the same device can confirm again if the answer got lost');

reset role;
select results_eq(
  $$ select auth_user_id, node_type, last_seen_at is not null from points where name = 'Front' $$,
  $$ select account_id, 'web', true from credentials where name = 'front' $$,
  'the account now belongs to the camera'
);
select ok((select not pg_temp.opens(credential) from credentials where name = 'front'), 'the credential does not open a second device');
select results_eq(
  $$ select id from auth.sessions where user_id = pg_temp.account('front') $$,
  array['70000000-0000-4000-8000-000000000001'::uuid],
  'and signs out one that was already checking it'
);

create temporary table own_folder as
select org_id || '/' || id || '/80000000-0000-4000-8000-000000000001/1.jpg' as snapshot from points where name = 'Front';
grant select on own_folder to authenticated;

select pg_temp.sign_in(pg_temp.account('front'), '70000000-0000-4000-8000-000000000002');
select throws_ok($$ select check_credential() $$, '42501', 'another device already used this credential', 'the second device learns that the credential was used');
select throws_ok($$ select connect_device('web') $$, '42501', 'another device already used this credential', 'and does not connect');
select throws_ok($$ select point_heartbeat() $$, '42501', 'another device is connected to this point', 'nor acts for the camera while its access lasts');
select ok((select not private.can_upload_snapshot(snapshot) from own_folder), 'nor sends images');
select pg_temp.sign_in(pg_temp.account('front'));
select ok((select private.can_upload_snapshot(snapshot) from own_folder), 'while the connected device does');

reset role;
update points set last_seen_at = null;
select pg_temp.sign_in(pg_temp.account('front'));
select results_eq(
  'select * from point_heartbeat()',
  $$ values ('20000000-0000-4000-8000-000000000001'::uuid, 'Front', true, 'standard', now()) $$,
  'reporting that it is on, a camera learns what it needs to watch'
);
reset role;
select results_eq('select name from points where last_seen_at is not null', array['Front'], 'a camera only updates when it was last seen itself');

select pg_temp.create_credential('rear', 2);
update private.point_credentials set expires_at = now() - interval '1 minute' where account_id = pg_temp.account('rear');
select pg_temp.sign_in(pg_temp.account('rear'));
select throws_ok($$ select check_credential() $$, 'PT410', 'this credential has expired', 'a credential works for 24 hours');
select throws_ok($$ select connect_device('web') $$, 'PT410', null, 'and does not connect after that');

reset role;
update private.point_credentials set expires_at = now() - interval '1 minute' where account_id = pg_temp.account('front');
select pg_temp.sign_in(pg_temp.account('front'));
select lives_ok($$ select point_heartbeat() $$, 'a connected device keeps working after the 24 hours');

select pg_temp.sign_in('10000000-0000-4000-8000-000000000001');
select throws_ok($$ select check_credential() $$, '42501', 'this account is not a credential', 'an admin account is not a credential');
select throws_ok($$ select connect_device('web') $$, '42501', null, 'and cannot take the place of a camera');

reset role;
select pg_temp.create_credential('front again', 1);
select is((select auth_user_id from points where name = 'Front'), null, 'a new credential disconnects the previous device');

create function pg_temp.deliver(signal_id uuid) returns uuid language sql as $$
  select submit_alert(signal_id, replace(snapshot, '80000000-0000-4000-8000-000000000001', signal_id::text), repeat('a', 64), now() - interval '10 minutes', '0.2.0', 'standard')
  from own_folder;
$$;
grant execute on function pg_temp.deliver(uuid) to authenticated;
insert into storage.objects (bucket_id, name)
select 'snapshots', replace(snapshot, '80000000-0000-4000-8000-000000000001', '80000000-0000-4000-8000-00000000000' || signal_number)
from own_folder, generate_series(1, 3) signal_number;
insert into storage.objects (bucket_id, name) select 'snapshots', replace(snapshot, '1.jpg', '2.jpg') from own_folder;

select pg_temp.sign_in(pg_temp.account('front'));
select throws_ok($$ select point_heartbeat() $$, '42501', 'a new credential replaced this device', 'the previous device learns that it was replaced');
select throws_ok($$ select check_credential() $$, '42501', 'this account is not a credential', 'its credential stops working');
select throws_ok($$ select connect_device('web') $$, '42501', 'this account is not a credential', 'so it cannot take the camera back');
select is((select count(*)::int from points) + (select count(*)::int from alert_events), 0, 'it reads nothing more about the camera');
select set_config('realtime.topic', 'point:50000000-0000-4000-8000-000000000001', true);
select throws_ok($$ insert into realtime.messages (topic, extension) values (realtime.topic(), 'presence') $$, '42501', null, 'nor announces that the camera is online');
select ok((select private.can_upload_snapshot(snapshot) from own_folder), 'but it can still send the images it kept');
select is(pg_temp.deliver('80000000-0000-4000-8000-000000000001'), '80000000-0000-4000-8000-000000000001', 'and deliver an alert that it kept without internet');
select is(
  (select add_alert_snapshot('80000000-0000-4000-8000-000000000001', replace(snapshot, '1.jpg', '2.jpg'), repeat('b', 64), now() - interval '10 minutes') from own_folder),
  2::smallint, 'with the other images of the signal'
);
select pg_temp.sign_in(pg_temp.account('front'), '70000000-0000-4000-8000-000000000002');
select throws_ok($$ select pg_temp.deliver('80000000-0000-4000-8000-000000000002') $$, '42501', null, 'another session of the same account delivers nothing');

reset role;
select results_eq(
  $$ select p.name, a.status from alerts a join points p on p.id = a.point_id $$,
  $$ values ('Front', 'new') $$,
  'the alert arrives as an alert of that camera'
);
select is((select last_seen_at from points where name = 'Front'), now(), 'and the camera does not look online because of it');
update points set status = 'disabled' where name = 'Front';
select pg_temp.sign_in(pg_temp.account('front'));
select throws_ok($$ select pg_temp.deliver('80000000-0000-4000-8000-000000000002') $$, '42501', 'this point is disabled', 'disabling the camera cuts the previous device off at once');

reset role;
update points set status = 'active' where name = 'Front';
update private.point_credentials set replaced_at = now() - interval '24 hours' where account_id = pg_temp.account('front');
select pg_temp.sign_in(pg_temp.account('front'));
select throws_ok($$ select pg_temp.deliver('80000000-0000-4000-8000-000000000003') $$, '42501', 'only a point can send alerts', 'after 24 hours it delivers nothing');
select ok((select not private.can_upload_snapshot(snapshot) from own_folder), 'nor sends images');

reset role;
select pg_temp.create_credential('gate', 3);
select is((select count(*)::int from auth.users where id = '10000000-0000-4000-8000-000000000003'), 0, 'an account that came from elsewhere is replaced too');
select is((select count(*)::int from auth.users where id = pg_temp.account('front')), 0, 'and the next credential deletes the accounts replaced more than 24 hours ago');
select throws_ok($$ update private.point_credentials set point_id = null $$, '23502', null, 'a credential always has a camera');

insert into alerts (id, org_id, point_id, trigger_type, rules_version, detected_at) values
  ('60000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', '50000000-0000-4000-8000-000000000002', 'standard', '0.2.0', now());
select throws_ok($$ select private.create_point_credential('50000000-0000-4000-8000-000000000002') $$, 'PT409', 'this point has an open alert', 'a camera with an open alert cannot be replaced');

insert into realtime.messages (topic, extension) values ('point:50000000-0000-4000-8000-000000000001', 'broadcast');

select pg_temp.sign_in(pg_temp.account('front again'));
select connect_device('web');

create function pg_temp.enter(topic text) returns void language sql as $$
  select set_config('realtime.topic', topic, true);
$$;

select pg_temp.enter('point:50000000-0000-4000-8000-000000000001');
select lives_ok($$ insert into realtime.messages (topic, extension) values (realtime.topic(), 'presence') $$, 'a camera announces that it is online');
select pg_temp.sign_in(pg_temp.account('front again'), '70000000-0000-4000-8000-000000000002');
select throws_ok($$ insert into realtime.messages (topic, extension) values (realtime.topic(), 'presence') $$, '42501', null, 'another device cannot announce it');
select pg_temp.sign_in(pg_temp.account('front again'));
select is((select count(*)::int from realtime.messages), 2, 'and reads its own channel, with the two kinds of reading Realtime asks for');
select throws_ok($$ insert into realtime.messages (topic, extension) values (realtime.topic(), 'broadcast') $$, '42501', null, 'but sends no other message');
select pg_temp.enter('point:50000000-0000-4000-8000-000000000002');
select throws_ok($$ insert into realtime.messages (topic, extension) values (realtime.topic(), 'presence') $$, '42501', null, 'it cannot pretend to be another camera');
select is((select count(*)::int from realtime.messages), 0, 'or see whether another camera is online');

select pg_temp.sign_in('10000000-0000-4000-8000-000000000001');
select pg_temp.enter('point:50000000-0000-4000-8000-000000000001');
select is((select count(*)::int from realtime.messages), 2, 'who sees the camera sees whether it is online');
select throws_ok($$ insert into realtime.messages (topic, extension) values (realtime.topic(), 'broadcast') $$, '42501', null, 'and sends no message to it');
select throws_ok($$ insert into realtime.messages (topic, extension) values (realtime.topic(), 'presence') $$, '42501', null, 'but cannot pretend to be it');
select pg_temp.enter('something-else');
select is((select count(*)::int from realtime.messages), 0, 'other channels stay closed');
select pg_temp.sign_in('10000000-0000-4000-8000-000000000002');
select pg_temp.enter('point:50000000-0000-4000-8000-000000000001');
select is((select count(*)::int from realtime.messages), 0, 'an operator of another unit does not see it');

reset role;
select is(
  (select count(*)::int from pg_class where relnamespace = 'private'::regnamespace and relkind = 'r'
    and has_table_privilege('authenticated', oid, 'select')),
  0, 'nobody reads the credentials table'
);

select * from finish();
rollback;
