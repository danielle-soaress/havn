begin;

create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(2);

set local role authenticated;
select is(public.server_time(), now(), 'a signed-in person reads the time of the server');

set local role anon;
select throws_ok($$ select public.server_time() $$, '42501', null, 'a visitor cannot read it');

select * from finish();
rollback;
