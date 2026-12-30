begin;

create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(55);

create function pg_temp.sign_in(account_id uuid) returns void language sql as $$
  select set_config('role', 'authenticated', true), set_config(
    'request.jwt.claims', json_build_object('sub', account_id, 'role', 'authenticated')::text, true
  );
$$;

insert into auth.users (id, email) values
  ('10000000-0000-4000-8000-000000000001', 'admin@test.test'),
  ('10000000-0000-4000-8000-000000000002', 'operator@test.test'),
  ('10000000-0000-4000-8000-000000000003', 'other-admin@test.test'),
  ('10000000-0000-4000-8000-000000000004', 'pending-admin@test.test'),
  ('10000000-0000-4000-8000-000000000005', 'demo@test.test');

insert into organizations (id, name, status, is_demo) values
  ('20000000-0000-4000-8000-000000000001', 'First', 'approved', false),
  ('20000000-0000-4000-8000-000000000002', 'Second', 'approved', false),
  ('20000000-0000-4000-8000-000000000003', 'Pending', 'pending', false),
  ('20000000-0000-4000-8000-000000000004', 'Demo', 'approved', true);

insert into memberships (org_id, user_id, role) values
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'admin'),
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002', 'operator'),
  ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000003', 'admin'),
  ('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000004', 'admin'),
  ('20000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000005', 'admin');

insert into units (id, org_id, name, archived_at) values
  ('30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 'North', null),
  ('30000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', 'Closed', now()),
  ('30000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000002', 'Other', null);

create temporary table created (name text primary key, id uuid, credential text);
grant select, insert, update on created to authenticated;

create function pg_temp.point(point_name text) returns uuid language sql as $$
  select id from created where name = point_name;
$$;

create function pg_temp.location_of(point_name text) returns uuid language sql security definer as $$
  select location_id from public.points where id = pg_temp.point(point_name);
$$;

create function pg_temp.answer(typed_pin text, point_name text) returns text language sql as $$
  select max(pin_answer) from public.create_credentials(public.enter_pin(typed_pin), array[pg_temp.point(point_name)]);
$$;

grant execute on function
  pg_temp.sign_in(uuid), pg_temp.point(text), pg_temp.location_of(text), pg_temp.answer(text, text)
to authenticated;

select pg_temp.sign_in('10000000-0000-4000-8000-000000000001');

select is(has_pin(), false, 'a new admin has no PIN');
select throws_ok($$select create_pin('12345')$$, 'PT422', null, 'a PIN has six digits');
select throws_ok($$select create_pin('12345a')$$, 'PT422', null, 'a PIN has only digits');
select throws_ok($$select create_pin(null)$$, 'PT422', null, 'a PIN cannot be empty');
select throws_ok($$select create_pin('777777')$$, 'PT422', null, 'a PIN cannot repeat one digit');
select throws_ok($$select create_pin('123456')$$, 'PT422', null, 'a PIN cannot be a sequence');
select throws_ok($$select create_pin('987654')$$, 'PT422', null, 'a PIN cannot be a sequence backwards');
select lives_ok($$select create_pin('274913')$$, 'an admin creates their PIN');
select is(has_pin(), true, 'the admin now has a PIN');
select throws_ok($$select create_pin('385024')$$, 'PT409', null, 'a PIN is not replaced by creating another');
select throws_ok('select * from private.admin_pins', '42501', null, 'nobody reads the PINs');

select lives_ok(
  $$insert into created (name, id)
    select point_name, point_id from add_location(
      ' Bus 1 ', 'vehicle', array['Front', ' Rear '], '30000000-0000-4000-8000-000000000001'
    )$$,
  'an admin adds a location with its cameras'
);
select results_eq(
  $$select name, location_type, unit_id::text, address from locations$$,
  $$values ('Bus 1', 'vehicle', '30000000-0000-4000-8000-000000000001', null)$$,
  'the location belongs to the unit and its name is trimmed'
);
select results_eq(
  $$select name, status, node_type from points order by name$$,
  $$values ('Front', 'active', null), ('Rear', 'active', null)$$,
  'the cameras start active and without a device'
);
select lives_ok(
  $$select add_location('Store', 'fixed_site', array['Entrance'], null, ' Main street, 10 ')$$,
  'a location does not need a unit'
);
select is((select address from locations where name = 'Store'), 'Main street, 10', 'a fixed location keeps its address');
select throws_ok(
  $$select add_location('Home', 'remote', array['Computer'], null, 'Main street, 10')$$,
  '23514', null, 'a remote location never keeps an address'
);
select throws_ok(
  $$select add_location('bus 1', 'vehicle', array['Front'], '30000000-0000-4000-8000-000000000001')$$,
  '23505', null, 'two locations of a unit cannot have the same name'
);
select throws_ok($$select add_location('  ', 'vehicle', array['Front'])$$, '23514', null, 'a location needs a name');
select throws_ok($$select add_location('Bus 2', 'vehicle', array[]::text[])$$, 'PT422', null, 'a location needs a camera');
select throws_ok($$select add_location('Bus 2', 'vehicle', array['Front', ' '])$$, '23514', null, 'a camera needs a name');
select throws_ok(
  $$select add_location('Bus 2', 'vehicle', array['Front', 'front'])$$,
  '23505', null, 'two cameras of a location cannot have the same name'
);
select throws_ok(
  $$select add_location('Bus 2', 'vehicle', array(select 'Camera ' || n from generate_series(1, 21) n))$$,
  'PT422', null, 'there is a maximum of cameras at a time'
);
select throws_ok(
  $$select add_location('Bus 2', 'vehicle', array['Front'], '30000000-0000-4000-8000-000000000002')$$,
  'PT404', null, 'an archived unit receives no location'
);
select throws_ok(
  $$select add_location('Bus 2', 'vehicle', array['Front'], '30000000-0000-4000-8000-000000000003')$$,
  'PT404', null, 'the unit of another organization receives no location'
);
select is((select count(*) from locations where name = 'Bus 2'), 0::bigint, 'a refused location leaves nothing behind');

select lives_ok(
  $$insert into created (name, id) select point_name, point_id from add_points(pg_temp.location_of('Front'), array['Middle'])$$,
  'an admin adds a camera to a location that exists'
);
select throws_ok(
  $$select add_points(pg_temp.location_of('Front'), array['MIDDLE'])$$,
  '23505', null, 'the new camera cannot repeat a name of the location'
);

select is(pg_temp.answer('000001', 'Front'), 'wrong', 'a wrong PIN creates no credential');
select is(
  (select credential from create_credentials(enter_pin('000001'), array[pg_temp.point('Front')])),
  null, 'the answer to a wrong PIN has no credential'
);
select is(
  (select count(*) from create_credentials(enter_pin('274913'), array[pg_temp.point('Front'), pg_temp.point('Rear')])
    where credential ~ '^hv_pt_[0-9A-F]{44}$'),
  2::bigint, 'the right PIN creates one credential for each camera'
);

reset role;
select results_eq(
  $$select p.name, h.created_by::text from private.credential_history h
    join points p on p.id = h.point_id order by p.name$$,
  $$values ('Front', '10000000-0000-4000-8000-000000000001'), ('Rear', '10000000-0000-4000-8000-000000000001')$$,
  'who created each credential stays recorded'
);
select is(
  (select wrong_attempts from private.admin_pins where user_id = '10000000-0000-4000-8000-000000000001'),
  0, 'the right PIN forgets the wrong attempts'
);

select pg_temp.sign_in('10000000-0000-4000-8000-000000000001');
select isnt(enter_pin('000001'), null, 'entering a wrong PIN does not tell that it is wrong');
select throws_ok(
  $$do $undone$ begin
    perform create_credentials(gen_random_uuid(), array[pg_temp.point('Front')]);
    raise exception 'the caller undoes the request' using errcode = 'PT406';
  end $undone$
  $$,
  'PT406', null, 'the caller can undo the request that answers'
);

reset role;
select is(
  (select wrong_attempts from private.admin_pins where user_id = '10000000-0000-4000-8000-000000000001'),
  1, 'the wrong attempt counts even if the answer is never read'
);

select pg_temp.sign_in('10000000-0000-4000-8000-000000000001');
select enter_pin('000001') from generate_series(1, 3);
select is(pg_temp.answer('000001', 'Front'), 'locked', 'the fifth wrong attempt locks the PIN');
select is(pg_temp.answer('274913', 'Front'), 'locked', 'a locked PIN refuses even the right one');

reset role;
update private.admin_pins set locked_until = now() - interval '1 second'
where user_id = '10000000-0000-4000-8000-000000000001';

select pg_temp.sign_in('10000000-0000-4000-8000-000000000001');
select is(pg_temp.answer('274913', 'Front'), 'correct', 'the PIN works again after the lock ends');

create temporary table attempts as select enter_pin('274913') as attempt;
select is(
  (select max(pin_answer) from create_credentials(gen_random_uuid(), array[pg_temp.point('Front')])),
  'wrong', 'only who entered the PIN can use the attempt'
);
select is(
  (select max(pin_answer) from create_credentials((select attempt from attempts), array[pg_temp.point('Front')])),
  'correct', 'who entered the PIN uses the attempt'
);
select is(
  (select max(pin_answer) from create_credentials((select attempt from attempts), array[pg_temp.point('Front')])),
  'wrong', 'an attempt works only once'
);
update attempts set attempt = enter_pin('274913');

reset role;
update private.admin_pins set last_attempt_at = now() - interval '1 minute'
where user_id = '10000000-0000-4000-8000-000000000001';

select pg_temp.sign_in('10000000-0000-4000-8000-000000000001');
select is(
  (select max(pin_answer) from create_credentials((select attempt from attempts), array[pg_temp.point('Front')])),
  'wrong', 'an attempt works for one minute'
);

select pg_temp.sign_in('10000000-0000-4000-8000-000000000002');
select throws_ok($$select create_pin('274913')$$, '42501', null, 'an operator has no PIN');
select throws_ok($$select add_location('Bus 3', 'vehicle', array['Front'])$$, '42501', null, 'an operator adds no location');
select throws_ok($$select add_points(pg_temp.location_of('Front'), array['Door'])$$, '42501', null, 'an operator adds no camera');
select throws_ok($$select enter_pin('274913')$$, '42501', null, 'an operator enters no PIN');
select throws_ok(
  $$select create_credentials(gen_random_uuid(), array[pg_temp.point('Front')])$$,
  '42501', null, 'an operator creates no credential'
);

select pg_temp.sign_in('10000000-0000-4000-8000-000000000003');
select isnt(enter_pin('274913'), null, 'entering a PIN does not tell that the admin has none');
select is(pg_temp.answer('274913', 'Front'), 'missing', 'an admin without a PIN creates no credential');
select create_pin('385024');
select throws_ok(
  $$select pg_temp.answer('385024', 'Front')$$, 'PT404', null, 'the camera of another organization gets no credential'
);
select throws_ok(
  $$select add_points(pg_temp.location_of('Front'), array['Door'])$$,
  'PT404', null, 'the location of another organization receives no camera'
);

select pg_temp.sign_in('10000000-0000-4000-8000-000000000004');
select throws_ok(
  $$select add_location('Bus 1', 'vehicle', array['Front'])$$, '42501', null, 'an organization adds cameras only after it is approved'
);

select pg_temp.sign_in('10000000-0000-4000-8000-000000000005');
select throws_ok(
  $$select add_location('Home', 'remote', array['One', 'Two', 'Three', 'Four', 'Five', 'Six'])$$,
  'PT403', null, 'a demo account does not go over its limit of cameras'
);
select lives_ok($$select add_location('Home', 'remote', array['Computer'])$$, 'a demo account adds its own camera');

select * from finish();
rollback;
