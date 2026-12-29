create table public.demo_limits (
  only_row boolean primary key default true check (only_row),
  points int not null check (points > 0),
  units int not null check (units > 0),
  operators int not null check (operators > 0),
  alerts_per_day int not null check (alerts_per_day > 0),
  lifetime_days int not null check (lifetime_days > 0)
);

insert into public.demo_limits (points, units, operators, alerts_per_day, lifetime_days)
values (5, 2, 5, 10, 7);

alter table public.demo_limits enable row level security;

grant select on public.demo_limits to anon, authenticated;

create policy "anyone reads the demo limits"
  on public.demo_limits for select to anon, authenticated
  using (true);

create function private.lock_demo_limits(target_org_id uuid)
returns public.demo_limits
language plpgsql
security definer
set search_path = ''
as $$
declare
  limits public.demo_limits;
begin
  perform 1 from public.organizations where id = target_org_id and is_demo for no key update;
  if not found then
    return null;
  end if;

  select * into strict limits from public.demo_limits;
  return limits;
end;
$$;

create function private.check_demo_points()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  limits public.demo_limits := private.lock_demo_limits(new.org_id);
begin
  if (
    select count(*) from public.points p
    where p.org_id = new.org_id and p.status = 'active' and p.id <> new.id
  ) >= limits.points then
    raise exception 'this demo account has reached its limit of points'
      using errcode = 'PT403', detail = 'points';
  end if;
  return new;
end;
$$;

create function private.check_demo_units()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  limits public.demo_limits := private.lock_demo_limits(new.org_id);
begin
  if (
    select count(*) from public.units u
    where u.org_id = new.org_id and u.archived_at is null and u.id <> new.id
  ) >= limits.units then
    raise exception 'this demo account has reached its limit of units'
      using errcode = 'PT403', detail = 'units';
  end if;
  return new;
end;
$$;

create function private.check_demo_operators()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  limits public.demo_limits := private.lock_demo_limits(new.org_id);
  account_creator constant int := 1;
begin
  if (
    select count(distinct m.user_id) from public.memberships m
    where m.org_id = new.org_id and m.user_id <> new.user_id and m.id <> new.id
  ) >= limits.operators + account_creator then
    raise exception 'this demo account has reached its limit of operators'
      using errcode = 'PT403', detail = 'operators';
  end if;
  return new;
end;
$$;

create function private.check_demo_alerts()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  limits public.demo_limits := private.lock_demo_limits(new.org_id);
begin
  if (
    select count(*)
    from public.alerts a
    join public.organization_settings s on s.org_id = a.org_id
    where a.org_id = new.org_id and a.created_at >= date_trunc('day', now(), s.timezone)
  ) >= limits.alerts_per_day then
    raise exception 'this demo account has reached its limit of alerts for today'
      using errcode = 'PT403', detail = 'alerts_per_day';
  end if;
  return new;
end;
$$;

create trigger check_demo_points
  before insert or update of org_id, status on public.points
  for each row when (new.status = 'active')
  execute function private.check_demo_points();

create trigger check_demo_units
  before insert or update of org_id, archived_at on public.units
  for each row when (new.archived_at is null)
  execute function private.check_demo_units();

create trigger check_demo_operators
  before insert or update of org_id, user_id on public.memberships
  for each row execute function private.check_demo_operators();

create trigger check_demo_alerts
  before insert on public.alerts
  for each row execute function private.check_demo_alerts();
