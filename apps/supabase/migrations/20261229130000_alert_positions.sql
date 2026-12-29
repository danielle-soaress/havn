create table public.alert_positions (
  alert_id uuid primary key,
  org_id uuid not null references public.organizations (id) on delete restrict,
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  gps_accuracy_m double precision check (gps_accuracy_m >= 0),
  foreign key (org_id, alert_id) references public.alerts (org_id, id) on delete cascade
);

alter table public.alert_positions enable row level security;

grant select on public.alert_positions to authenticated;

create policy "only who can open an alert reads its position"
  on public.alert_positions for select to authenticated
  using (private.can_open_alert(alert_id));

insert into public.alert_positions (alert_id, org_id, latitude, longitude, gps_accuracy_m)
select id, org_id, latitude, longitude, gps_accuracy_m
from public.alerts
where latitude is not null;

create or replace function public.submit_alert(
  signal_id uuid,
  snapshot_path text,
  evidence_hash text,
  detected_at timestamptz,
  rules_version text,
  preset text,
  hand_box jsonb default null,
  latitude double precision default null,
  longitude double precision default null,
  gps_accuracy_m double precision default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  max_new_alerts_per_minute constant int := 5;
  clock_tolerance constant interval := interval '1 minute';
  caller public.points := private.lock_current_point();
  target_alert_id uuid;
  open_alert_status text;
  is_repeated boolean;
  in_vehicle boolean;
begin
  if signal_id is null or detected_at is null then
    raise exception 'signal_id and detected_at are required' using errcode = 'check_violation';
  end if;

  select e.alert_id into target_alert_id
  from public.alert_events e
  join public.alerts a on a.id = e.alert_id
  where e.payload ->> 'signal_id' = submit_alert.signal_id::text
    and e.event_type in ('signal_confirmed', 'signal_repeated')
    and a.point_id = caller.id;
  if target_alert_id is not null then
    return target_alert_id;
  end if;

  if detected_at > now() + clock_tolerance then
    raise exception 'detected_at is in the future' using errcode = 'check_violation';
  end if;

  select l.location_type = 'vehicle' into in_vehicle
  from public.locations l
  where l.id = caller.location_id;

  select a.id, a.status into target_alert_id, open_alert_status
  from public.alerts a
  where a.point_id = caller.id and a.status in ('new', 'acknowledged', 'pending_close')
  for update;
  is_repeated := target_alert_id is not null;

  if not is_repeated then
    if (
      select count(*) from public.alerts a
      where a.point_id = caller.id and a.created_at > now() - interval '1 minute'
    ) >= max_new_alerts_per_minute then
      raise exception 'too many alerts from this point' using errcode = 'PT429';
    end if;

    target_alert_id := signal_id;
    insert into public.alerts (id, org_id, point_id, trigger_type, rules_version, detected_at)
    values (
      signal_id, caller.org_id, caller.id, preset, submit_alert.rules_version, submit_alert.detected_at
    );
  end if;

  insert into public.alert_events (org_id, alert_id, event_type, payload)
  values (
    caller.org_id,
    target_alert_id,
    case when is_repeated then 'signal_repeated' else 'signal_confirmed' end,
    jsonb_build_object('signal_id', signal_id, 'detected_at', submit_alert.detected_at)
  );

  if in_vehicle and submit_alert.latitude is not null and (
    not is_repeated
    or exists (
      select 1 from public.alerts a
      where a.id = target_alert_id and a.detected_at < submit_alert.detected_at
    )
  ) then
    insert into public.alert_positions (org_id, alert_id, latitude, longitude, gps_accuracy_m)
    values (
      caller.org_id, target_alert_id, submit_alert.latitude, submit_alert.longitude, submit_alert.gps_accuracy_m
    )
    on conflict on constraint alert_positions_pkey do update
    set latitude = excluded.latitude,
      longitude = excluded.longitude,
      gps_accuracy_m = excluded.gps_accuracy_m;
  end if;

  if open_alert_status = 'pending_close' then
    update public.alerts a
    set status = 'new',
      case_id = null,
      assigned_to = null,
      assigned_at = null,
      operator_seen_at = null,
      help_called_at = null,
      waiting_since = now(),
      unit_notified_at = null,
      org_notified_at = null
    where a.id = target_alert_id;

    insert into public.alert_events (org_id, alert_id, event_type)
    values (caller.org_id, target_alert_id, 'returned_to_unit');
  end if;

  perform private.store_snapshot(
    caller, target_alert_id, signal_id, snapshot_path, submit_alert.evidence_hash,
    submit_alert.detected_at, submit_alert.hand_box
  );

  return target_alert_id;
end;
$$;

alter table public.alerts
  drop column latitude,
  drop column longitude,
  drop column gps_accuracy_m;
