begin;

create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(27);

create function pg_temp.demo() returns uuid language sql immutable as $$
  select '20000000-0000-4000-8000-000000000001'::uuid;
$$;

create function pg_temp.real() returns uuid language sql immutable as $$
  select '20000000-0000-4000-8000-000000000002'::uuid;
$$;

create function pg_temp.person(n int) returns uuid language sql immutable as $$
  select ('10000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid;
$$;

create function pg_temp.unit(n int) returns uuid language sql immutable as $$
  select ('30000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid;
$$;

create function pg_temp.location(org uuid) returns uuid language sql immutable as $$
  select ('40000000-0000-4000-8000-' || right(org::text, 12))::uuid;
$$;

create function pg_temp.point(n int) returns uuid language sql immutable as $$
  select ('50000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid;
$$;

create function pg_temp.signal(n int) returns uuid language sql immutable as $$
  select ('60000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid;
$$;

grant execute on function pg_temp.signal(int) to authenticated;

create function pg_temp.add_units(org uuid, first int, last int) returns void language sql as $$
  insert into public.units (id, org_id, name)
  select pg_temp.unit(n), org, 'Unit ' || n from generate_series(first, last) as n;
$$;

create function pg_temp.add_points(org uuid, first int, last int) returns void language sql as $$
  insert into public.points (id, org_id, location_id, name)
  select pg_temp.point(n), org, pg_temp.location(org), 'Point ' || n from generate_series(first, last) as n;
$$;

create function pg_temp.add_people(org uuid, first int, last int, unit uuid default null) returns void language sql as $$
  insert into public.memberships (org_id, unit_id, user_id, role)
  select org, unit, pg_temp.person(n), 'operator' from generate_series(first, last) as n;
$$;

create function pg_temp.add_alerts(org uuid, point int, first int, last int, created timestamptz default now())
returns void language sql as $$
  insert into public.alerts (id, org_id, point_id, trigger_type, rules_version, detected_at, created_at, status, ended_at)
  select pg_temp.signal(n), org, pg_temp.point(point), 'standard', '0.2.0', created, created, 'ended', created
  from generate_series(first, last) as n;
$$;

create function pg_temp.send_signal(n int) returns uuid language plpgsql as $$
declare
  path text := pg_temp.demo() || '/' || pg_temp.point(1) || '/' || pg_temp.signal(n) || '/1.jpg';
  answer uuid;
begin
  insert into storage.objects (bucket_id, name) values ('snapshots', path);
  perform set_config('role', 'authenticated', true), set_config(
    'request.jwt.claims', json_build_object('sub', pg_temp.person(20), 'role', 'authenticated')::text, true
  );
  answer := public.submit_alert(pg_temp.signal(n), path, repeat('a', 64), now(), '0.2.0', 'standard');
  perform set_config('role', 'postgres', true);
  return answer;
end;
$$;

insert into auth.users (id, email)
select pg_temp.person(n), 'user-' || n || '@test.test' from generate_series(1, 20) as n;

insert into organizations (id, name, status, is_demo) values
  (pg_temp.demo(), 'Demo', 'approved', true),
  (pg_temp.real(), 'Real', 'approved', false);

insert into locations (id, org_id, name, location_type) values
  (pg_temp.location(pg_temp.demo()), pg_temp.demo(), 'Desk', 'remote'),
  (pg_temp.location(pg_temp.real()), pg_temp.real(), 'Desk', 'remote');

set local role anon;
select results_eq(
  $$ select points, units, operators, alerts_per_day, lifetime_days from demo_limits $$,
  $$ values (5, 2, 5, 10, 7) $$,
  'a visitor reads the limits before signing up'
);
select throws_ok($$ update demo_limits set points = 100 $$, '42501', null, 'a visitor cannot change them');
set local role authenticated;
select throws_ok($$ update demo_limits set points = 100 $$, '42501', null, 'a signed-in person cannot change them');
select throws_ok($$ delete from demo_limits $$, '42501', null, 'or delete them');
reset role;
select throws_ok(
  $$ insert into demo_limits (points, units, operators, alerts_per_day, lifetime_days) values (9, 9, 9, 9, 9) $$,
  '23505', null, 'there is a single set of limits for every demo account'
);

select lives_ok($$ select pg_temp.add_units(pg_temp.demo(), 1, 2) $$, 'a demo account has up to 2 units');
select throws_ok($$ select pg_temp.add_units(pg_temp.demo(), 3, 3) $$, 'PT403', null, 'a third unit is refused');
update units set archived_at = now() where id = pg_temp.unit(1);
select lives_ok($$ select pg_temp.add_units(pg_temp.demo(), 3, 3) $$, 'an archived unit gives its place to another');
select throws_ok(
  $$ update units set archived_at = null where id = pg_temp.unit(1) $$,
  'PT403', null, 'and only comes back when there is room'
);
select lives_ok($$ update units set name = 'New name' where id = pg_temp.unit(2) $$, 'a full account still renames its units');

select lives_ok($$ select pg_temp.add_points(pg_temp.demo(), 1, 5) $$, 'a demo account has up to 5 points');
select throws_ok($$ select pg_temp.add_points(pg_temp.demo(), 6, 6) $$, 'PT403', null, 'a sixth point is refused');
update points set status = 'disabled' where id = pg_temp.point(5);
select lives_ok($$ select pg_temp.add_points(pg_temp.demo(), 6, 6) $$, 'a disabled point gives its place to another');
select throws_ok(
  $$ update points set status = 'active' where id = pg_temp.point(5) $$,
  'PT403', null, 'and only comes back when there is room'
);

select lives_ok($$ select pg_temp.add_people(pg_temp.demo(), 1, 6) $$, 'who created the account adds up to 5 operators');
select throws_ok($$ select pg_temp.add_people(pg_temp.demo(), 7, 7) $$, 'PT403', null, 'a sixth operator is refused');
select lives_ok(
  $$ select pg_temp.add_people(pg_temp.demo(), 6, 6, pg_temp.unit(2)) $$,
  'an operator already there joins one more unit'
);

update points set auth_user_id = pg_temp.person(20) where id = pg_temp.point(1);
update organization_settings set timezone = 'Asia/Tokyo' where org_id = pg_temp.demo();
select pg_temp.add_alerts(pg_temp.demo(), 2, 101, 112, date_trunc('day', now(), 'Asia/Tokyo') - interval '1 second');

select is(pg_temp.send_signal(1), pg_temp.signal(1), 'the alerts of yesterday do not count, in the time zone of the account');
select lives_ok($$ select pg_temp.add_alerts(pg_temp.demo(), 2, 2, 10) $$, 'a demo account has up to 10 alerts per day');
select is(pg_temp.send_signal(11), pg_temp.signal(1), 'a repeated signal still arrives after the limit');
update alerts set status = 'ended', ended_at = now() where id = pg_temp.signal(1);
select throws_ok($$ select pg_temp.send_signal(12) $$, 'PT403', null, 'the eleventh alert is refused, from any point');

select lives_ok($$ select pg_temp.add_units(pg_temp.real(), 11, 20) $$, 'a real organization has no limit of units');
select lives_ok($$ select pg_temp.add_points(pg_temp.real(), 11, 20) $$, 'or points');
select lives_ok($$ select pg_temp.add_people(pg_temp.real(), 1, 19) $$, 'or operators');
select lives_ok($$ select pg_temp.add_alerts(pg_temp.real(), 11, 201, 230) $$, 'or alerts');

update demo_limits set alerts_per_day = 11;
select lives_ok($$ select pg_temp.add_alerts(pg_temp.demo(), 2, 13, 13) $$, 'changing the table changes every demo account');

delete from demo_limits;
select throws_ok(
  $$ select pg_temp.add_alerts(pg_temp.demo(), 2, 14, 14) $$,
  'P0002', null, 'without the limits, a demo account is refused instead of having none'
);

select * from finish();
rollback;
