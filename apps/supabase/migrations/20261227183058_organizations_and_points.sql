create extension if not exists ltree with schema extensions;

alter default privileges for role postgres in schema public
  revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public
  revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public
  revoke all on functions from anon, authenticated;
alter default privileges for role postgres
  revoke execute on functions from public;

create schema private;
grant usage on schema private to authenticated;

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (btrim(name) <> ''),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (btrim(full_name) <> ''),
  created_at timestamptz not null default now()
);

create table public.units (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete restrict,
  parent_id uuid,
  name text not null check (btrim(name) <> ''),
  kind text,
  path extensions.ltree not null,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  unique (org_id, id),
  foreign key (org_id, parent_id) references public.units (org_id, id) on delete restrict
);

create unique index units_active_name_key on public.units (org_id, parent_id, lower(name))
  nulls not distinct where archived_at is null;
create index units_path_idx on public.units using gist (path extensions.gist_ltree_ops);

create table public.memberships (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete restrict,
  unit_id uuid,
  user_id uuid not null references auth.users (id) on delete restrict,
  role text not null check (role in ('admin', 'operator')),
  created_at timestamptz not null default now(),
  unique nulls not distinct (org_id, user_id, unit_id),
  foreign key (org_id, unit_id) references public.units (org_id, id) on delete cascade
);

create index memberships_user_id_idx on public.memberships (user_id);

create table public.locations (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete restrict,
  unit_id uuid,
  name text not null check (btrim(name) <> ''),
  location_type text not null check (location_type in ('vehicle', 'fixed_site', 'remote')),
  address text,
  city text,
  state text check (state ~ '^[A-Z]{2}$'),
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  unique (org_id, id),
  foreign key (org_id, unit_id) references public.units (org_id, id) on delete restrict,
  constraint locations_coordinates_together check ((latitude is null) = (longitude is null)),
  constraint locations_remote_has_no_address check (
    location_type <> 'remote' or (address is null and latitude is null)
  )
);

create unique index locations_active_name_key on public.locations (org_id, unit_id, lower(name))
  nulls not distinct where archived_at is null;

create table public.points (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete restrict,
  location_id uuid not null,
  auth_user_id uuid unique references auth.users (id) on delete restrict,
  name text not null check (btrim(name) <> ''),
  node_type text check (node_type in ('web', 'pi_python')),
  status text not null default 'active' check (status in ('active', 'disabled')),
  rules_override jsonb,
  app_version text,
  hardware_model text,
  last_seen_at timestamptz,
  created_at timestamptz not null default now(),
  unique (org_id, id),
  foreign key (org_id, location_id) references public.locations (org_id, id) on delete restrict
);

create index points_location_id_idx on public.points (location_id);

create function private.set_unit_path()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  own_label text := replace(new.id::text, '-', '_');
  parent_path text;
begin
  if new.parent_id is null then
    new.path := own_label::extensions.ltree;
    return new;
  end if;

  select path::text into parent_path from public.units where id = new.parent_id;

  if own_label = any (string_to_array(parent_path, '.')) or new.parent_id = new.id then
    raise exception 'a unit cannot be inside itself' using errcode = 'check_violation';
  end if;

  new.path := (parent_path || '.' || own_label)::extensions.ltree;
  return new;
end;
$$;

create function private.move_child_units()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.units set parent_id = new.id where parent_id = new.id;
  return null;
end;
$$;

create trigger set_unit_path
  before insert or update of parent_id, path on public.units
  for each row execute function private.set_unit_path();

create trigger move_child_units
  after update of parent_id on public.units
  for each row execute function private.move_child_units();

create function private.is_member(target_org_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.memberships
    where user_id = (select auth.uid()) and org_id = target_org_id
  );
$$;

create function private.is_admin(target_org_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.memberships
    where user_id = (select auth.uid()) and org_id = target_org_id and role = 'admin'
  );
$$;

create function private.shares_organization(target_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.memberships mine
    join public.memberships theirs on theirs.org_id = mine.org_id
    where mine.user_id = (select auth.uid()) and theirs.user_id = target_user_id
  );
$$;

create function private.can_see_unit(target_org_id uuid, target_unit_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.memberships m
    left join public.units own on own.id = m.unit_id
    left join public.units target on target.id = target_unit_id
    where m.user_id = (select auth.uid())
      and m.org_id = target_org_id
      and (m.unit_id is null or target.path operator(extensions.<@) own.path)
  );
$$;

create function private.is_above_own_unit(target_org_id uuid, target_path extensions.ltree)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.memberships m
    join public.units own on own.id = m.unit_id
    where m.user_id = (select auth.uid())
      and m.org_id = target_org_id
      and target_path operator(extensions.@>) own.path
  );
$$;

create function private.can_see_location(target_location_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.locations
    where id = target_location_id and private.can_see_unit(org_id, unit_id)
  );
$$;

grant execute on function
  private.is_member(uuid),
  private.is_admin(uuid),
  private.shares_organization(uuid),
  private.can_see_unit(uuid, uuid),
  private.is_above_own_unit(uuid, extensions.ltree),
  private.can_see_location(uuid)
to authenticated;

alter table public.organizations enable row level security;
alter table public.profiles enable row level security;
alter table public.memberships enable row level security;
alter table public.units enable row level security;
alter table public.locations enable row level security;
alter table public.points enable row level security;

grant select on
  public.organizations,
  public.profiles,
  public.memberships,
  public.units,
  public.locations,
  public.points
to authenticated;

create policy "members read their organization"
  on public.organizations for select to authenticated
  using (private.is_member(id));

create policy "people read themselves and their colleagues"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or private.shares_organization(id));

create policy "people read their memberships and admins read all"
  on public.memberships for select to authenticated
  using (user_id = (select auth.uid()) or private.is_admin(org_id));

create policy "members read their units and the ones above"
  on public.units for select to authenticated
  using (private.can_see_unit(org_id, id) or private.is_above_own_unit(org_id, path));

create policy "members read the locations of their units"
  on public.locations for select to authenticated
  using (private.can_see_unit(org_id, unit_id));

create policy "members read the points of their units and a point reads itself"
  on public.points for select to authenticated
  using (auth_user_id = (select auth.uid()) or private.can_see_location(location_id));
