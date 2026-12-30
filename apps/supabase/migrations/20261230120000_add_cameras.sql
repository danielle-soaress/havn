create table private.admin_pins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  pin_hash text not null,
  wrong_attempts int not null default 0,
  locked_until timestamptz,
  created_at timestamptz not null default now()
);

create table private.credential_history (
  id bigint generated always as identity primary key,
  point_id uuid not null references public.points (id) on delete cascade,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index credential_history_point_id_idx on private.credential_history (point_id, created_at desc);

create unique index points_active_name_key on public.points (location_id, lower(name))
  where status = 'active';

create function private.own_organization()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  own_org_id uuid;
begin
  select distinct o.id into strict own_org_id
  from public.memberships m
  join public.organizations o on o.id = m.org_id
  where m.user_id = (select auth.uid()) and m.role = 'admin' and o.status = 'approved';

  return own_org_id;
exception
  when no_data_found then
    raise exception 'only an admin of an approved organization can do this' using errcode = 'insufficient_privilege';
end;
$$;

create function public.has_pin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from private.admin_pins where user_id = (select auth.uid()));
$$;

create function public.create_pin(pin text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.own_organization();

  if pin is null
    or pin !~ '^[0-9]{6}$'
    or pin ~ '^([0-9])\1{5}$'
    or position(pin in '01234567890') > 0
    or position(pin in '09876543210') > 0
  then
    raise exception 'this PIN is too easy to guess' using errcode = 'PT422';
  end if;

  insert into private.admin_pins (user_id, pin_hash)
  values ((select auth.uid()), extensions.crypt(pin, extensions.gen_salt('bf')))
  on conflict (user_id) do nothing;

  if not found then
    raise exception 'this admin already has a PIN' using errcode = 'PT409';
  end if;
end;
$$;

create function private.check_pin(typed_pin text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  max_attempts constant int := 5;
  own_pin private.admin_pins;
begin
  select * into own_pin from private.admin_pins where user_id = (select auth.uid()) for update;

  if own_pin.user_id is null then
    return 'missing';
  end if;
  if own_pin.locked_until > now() then
    return 'locked';
  end if;

  if own_pin.pin_hash = extensions.crypt(coalesce(typed_pin, ''), own_pin.pin_hash) then
    update private.admin_pins set wrong_attempts = 0, locked_until = null where user_id = own_pin.user_id;
    return 'correct';
  end if;

  if own_pin.wrong_attempts + 1 >= max_attempts then
    update private.admin_pins
    set wrong_attempts = 0, locked_until = now() + interval '15 minutes'
    where user_id = own_pin.user_id;
    return 'locked';
  end if;

  update private.admin_pins set wrong_attempts = wrong_attempts + 1 where user_id = own_pin.user_id;
  return 'wrong';
end;
$$;

create function private.insert_points(target_org_id uuid, target_location_id uuid, point_names text[])
returns setof public.points
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(cardinality(point_names), 0) not between 1 and 20 then
    raise exception 'add from 1 to 20 points at a time' using errcode = 'PT422';
  end if;

  return query
  insert into public.points (org_id, location_id, name)
  select target_org_id, target_location_id, btrim(point_name)
  from unnest(point_names) with ordinality as typed (point_name, typed_order)
  order by typed_order
  returning *;
end;
$$;

create function public.add_location(
  location_name text,
  location_type text,
  point_names text[],
  unit_id uuid default null,
  address text default null
)
returns table (point_id uuid, point_name text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  own_org_id uuid := private.own_organization();
  new_location_id uuid;
begin
  if add_location.unit_id is not null then
    perform 1 from public.units u
    where u.id = add_location.unit_id and u.org_id = own_org_id and u.archived_at is null
    for share;
    if not found then
      raise exception 'this unit does not exist' using errcode = 'PT404';
    end if;
  end if;

  insert into public.locations (org_id, unit_id, name, location_type, address)
  values (
    own_org_id, add_location.unit_id, btrim(location_name), add_location.location_type,
    nullif(btrim(add_location.address), '')
  )
  returning id into new_location_id;

  return query select p.id, p.name from private.insert_points(own_org_id, new_location_id, point_names) p;
end;
$$;

create function public.add_points(location_id uuid, point_names text[])
returns table (point_id uuid, point_name text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  own_org_id uuid := private.own_organization();
begin
  perform 1 from public.locations l
  where l.id = add_points.location_id and l.org_id = own_org_id and l.archived_at is null
  for share;
  if not found then
    raise exception 'this location does not exist' using errcode = 'PT404';
  end if;

  return query select p.id, p.name from private.insert_points(own_org_id, add_points.location_id, point_names) p;
end;
$$;

create function public.create_credentials(pin text, point_ids uuid[])
returns table (pin_answer text, point_id uuid, credential text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  own_org_id uuid := private.own_organization();
  answer text := private.check_pin(pin);
  wanted_ids uuid[] := array(select distinct unnest(point_ids) order by 1);
begin
  if answer <> 'correct' then
    return query select answer, null::uuid, null::text;
    return;
  end if;

  if cardinality(wanted_ids) not between 1 and 20 then
    raise exception 'create from 1 to 20 credentials at a time' using errcode = 'PT422';
  end if;
  if (select count(*) from public.points p where p.id = any (wanted_ids) and p.org_id = own_org_id)
    <> cardinality(wanted_ids)
  then
    raise exception 'this point does not exist' using errcode = 'PT404';
  end if;

  insert into private.credential_history (point_id, created_by)
  select wanted_id, (select auth.uid()) from unnest(wanted_ids) wanted_id;

  return query
  select answer, wanted_id, private.create_point_credential(wanted_id)
  from unnest(wanted_ids) wanted_id;
end;
$$;

grant execute on function
  public.has_pin(),
  public.create_pin(text),
  public.add_location(text, text, text[], uuid, text),
  public.add_points(uuid, text[]),
  public.create_credentials(text, uuid[])
to authenticated;
