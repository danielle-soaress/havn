create function private.are_display_labels(display_labels jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(bool_and(
    label.name in ('firstUnit', 'secondUnit', 'vehicle', 'fixedSite', 'remote')
    and jsonb_typeof(label.value) = 'string'
    and btrim(label.value #>> '{}') <> ''
    and char_length(label.value #>> '{}') <= 24
  ), true)
  from jsonb_each(display_labels) as label (name, value);
$$;

alter table public.organization_settings
  add constraint organization_settings_known_display_labels check (private.are_display_labels(display_labels));

create function public.save_organization(organization_name text, time_zone text, display_labels jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  own_org_id uuid := private.own_organization();
begin
  if not exists (select 1 from pg_catalog.pg_timezone_names where name = time_zone) then
    raise exception 'unknown time zone' using errcode = 'check_violation';
  end if;

  update public.organizations set name = btrim(organization_name) where id = own_org_id;

  update public.organization_settings s
  set timezone = save_organization.time_zone,
    display_labels = save_organization.display_labels,
    updated_at = now(),
    updated_by = (select auth.uid())
  where s.org_id = own_org_id;
end;
$$;

create function public.save_alert_settings(
  confirmation_preset text,
  alert_repeat_minutes int,
  alert_escalate_minutes int,
  alert_resolve_minutes int,
  operator_offline_minutes int,
  late_alert_minutes int,
  retry_window_hours int,
  extra_snapshots_max int,
  retention_days int
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  own_org_id uuid := private.own_organization();
begin
  update public.organization_settings s
  set confirmation_preset = save_alert_settings.confirmation_preset,
    alert_repeat_minutes = save_alert_settings.alert_repeat_minutes,
    alert_escalate_minutes = save_alert_settings.alert_escalate_minutes,
    alert_resolve_minutes = save_alert_settings.alert_resolve_minutes,
    operator_offline_minutes = save_alert_settings.operator_offline_minutes,
    late_alert_minutes = save_alert_settings.late_alert_minutes,
    retry_window_hours = save_alert_settings.retry_window_hours,
    extra_snapshots_max = save_alert_settings.extra_snapshots_max,
    retention_days = save_alert_settings.retention_days,
    updated_at = now(),
    updated_by = (select auth.uid())
  where s.org_id = own_org_id;
end;
$$;

create function public.list_operators()
returns table (user_id uuid, full_name text, email text, role text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  own_org_id uuid := private.own_organization();
begin
  return query
  select u.id, coalesce(p.full_name, u.email::text), u.email::text,
    case when bool_or(m.role = 'admin') then 'admin' else 'operator' end
  from public.memberships m
  join auth.users u on u.id = m.user_id
  left join public.profiles p on p.id = m.user_id
  where m.org_id = own_org_id
  group by u.id, p.full_name, u.email
  order by lower(coalesce(p.full_name, u.email::text)), u.id;
end;
$$;

create function private.leave_alerts_open(in_hands uuid[], operator_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  without_help uuid[];
begin
  select coalesce(array_agg(a.id), '{}') into without_help
  from public.alerts a
  where a.id = any (in_hands) and a.help_called_at is null;

  perform private.record_event(in_hands, 'operator_left', operator_id);

  update public.alerts a
  set status = 'pending_close',
    assigned_to = null,
    assigned_at = null,
    operator_seen_at = null,
    confirmed_at = null
  where a.id = any (in_hands) and a.help_called_at is not null;

  perform private.return_to_unit(without_help);
end;
$$;

create or replace function public.leave_case_open()
returns setof public.alerts
language plpgsql
security definer
set search_path = ''
as $$
declare
  operator_id uuid := private.lock_operator();
  in_hands uuid[] := private.lock_alerts_in_hands(operator_id);
begin
  perform private.leave_alerts_open(in_hands, operator_id);

  return query select a.* from public.alerts a where a.id = any (in_hands);
end;
$$;

create function public.remove_operator(operator_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  own_org_id uuid := private.own_organization();
  roles text[];
begin
  perform pg_advisory_xact_lock(hashtextextended(remove_operator.operator_id::text, 0));

  select array_agg(own.role) into roles
  from (
    select m.role
    from public.memberships m
    where m.org_id = own_org_id and m.user_id = remove_operator.operator_id
    for update
  ) own;

  if roles is null then
    raise exception 'this person is not in the organization' using errcode = 'PT404';
  end if;
  if 'admin' = any (roles) then
    raise exception 'an admin cannot remove an admin' using errcode = 'insufficient_privilege';
  end if;

  perform private.leave_alerts_open(
    private.lock_alerts_in_hands(remove_operator.operator_id), remove_operator.operator_id
  );

  delete from public.memberships m
  where m.org_id = own_org_id and m.user_id = remove_operator.operator_id;
end;
$$;

grant execute on function
  public.save_organization(text, text, jsonb),
  public.save_alert_settings(text, int, int, int, int, int, int, int, int),
  public.list_operators(),
  public.remove_operator(uuid)
to authenticated;

create index alert_events_actor_id_idx on public.alert_events (actor_id, org_id) where actor_id is not null;

create function private.handled_alerts_of_own_organization(target_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.alert_events e
    join public.memberships mine on mine.org_id = e.org_id
    where e.actor_id = target_user_id and mine.user_id = (select auth.uid())
  );
$$;

grant execute on function private.handled_alerts_of_own_organization(uuid) to authenticated;

create policy "people read the names in the history of their organization's alerts"
  on public.profiles for select to authenticated
  using (private.handled_alerts_of_own_organization(id));
