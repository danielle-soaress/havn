create table public.organization_settings (
  org_id uuid primary key references public.organizations (id) on delete restrict,
  display_labels jsonb not null default '{}' check (jsonb_typeof(display_labels) = 'object'),
  timezone text not null default 'America/Sao_Paulo',
  confirmation_preset text not null default 'standard'
    check (confirmation_preset in ('standard', 'repetitions')),
  retention_days int not null default 30 check (retention_days between 7 and 90),
  retry_window_hours int not null default 24 check (retry_window_hours between 5 and 48),
  extra_snapshots_max int not null default 3 check (extra_snapshots_max between 0 and 10),
  late_alert_minutes int not null default 5 check (late_alert_minutes between 1 and 30),
  alert_repeat_minutes int not null default 3 check (alert_repeat_minutes between 1 and 10),
  alert_escalate_minutes int not null default 5 check (alert_escalate_minutes between 2 and 15),
  alert_resolve_minutes int not null default 10 check (alert_resolve_minutes between 2 and 30),
  operator_offline_minutes int not null default 2 check (operator_offline_minutes between 1 and 10),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete restrict,
  constraint organization_settings_unit_before_others check (alert_escalate_minutes > alert_repeat_minutes)
);

create table public.alerts (
  id uuid primary key,
  org_id uuid not null references public.organizations (id) on delete restrict,
  point_id uuid not null,
  status text not null default 'new'
    check (status in ('new', 'acknowledged', 'pending_close', 'ended', 'dismissed')),
  trigger_type text not null check (trigger_type in ('standard', 'repetitions')),
  rules_version text not null check (length(rules_version) between 1 and 40),
  detected_at timestamptz not null,
  created_at timestamptz not null default now(),
  case_id uuid,
  assigned_to uuid references auth.users (id) on delete restrict,
  assigned_at timestamptz,
  operator_seen_at timestamptz,
  help_called_at timestamptz,
  waiting_since timestamptz not null default now(),
  unit_notified_at timestamptz,
  org_notified_at timestamptz,
  ended_at timestamptz,
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  gps_accuracy_m double precision check (gps_accuracy_m >= 0),
  unique (org_id, id),
  foreign key (org_id, point_id) references public.points (org_id, id) on delete restrict,
  constraint alerts_coordinates_together check ((latitude is null) = (longitude is null)),
  constraint alerts_acknowledged_has_operator check (status <> 'acknowledged' or assigned_to is not null)
);

create unique index alerts_one_open_per_point on public.alerts (point_id)
  where status in ('new', 'acknowledged', 'pending_close');
create index alerts_org_id_created_at_idx on public.alerts (org_id, created_at desc);
create index alerts_point_id_created_at_idx on public.alerts (point_id, created_at desc);
create index alerts_assigned_to_idx on public.alerts (assigned_to) where assigned_to is not null;
create index alerts_case_id_idx on public.alerts (case_id) where case_id is not null;

create table public.alert_snapshots (
  alert_id uuid not null,
  seq smallint not null check (seq > 0),
  org_id uuid not null references public.organizations (id) on delete restrict,
  path text not null unique,
  evidence_hash text not null check (evidence_hash ~ '^[0-9a-f]{64}$'),
  captured_at timestamptz not null,
  hand_box jsonb,
  primary key (alert_id, seq),
  constraint alert_snapshots_hand_box_in_frame check (hand_box is null or coalesce(
    (hand_box ->> 'x')::real between 0 and 1
    and (hand_box ->> 'y')::real between 0 and 1
    and (hand_box ->> 'w')::real between 0 and 1
    and (hand_box ->> 'h')::real between 0 and 1,
    false
  )),
  foreign key (org_id, alert_id) references public.alerts (org_id, id) on delete cascade
);

create table public.alert_events (
  id bigint generated always as identity primary key,
  org_id uuid not null references public.organizations (id) on delete restrict,
  alert_id uuid not null,
  actor_id uuid references auth.users (id) on delete restrict,
  event_type text not null check (event_type in (
    'signal_confirmed', 'signal_repeated', 'acknowledged', 'snapshots_viewed', 'snapshot_requested',
    'police_called', 'note', 'integrity_checked', 'dismissed', 'ended', 'operator_left',
    'returned_to_unit', 'unit_notified', 'org_notified', 'case_joined', 'case_split'
  )),
  payload jsonb not null default '{}' check (jsonb_typeof(payload) = 'object'),
  recorded_at timestamptz not null default now(),
  foreign key (org_id, alert_id) references public.alerts (org_id, id) on delete cascade
);

create index alert_events_alert_id_idx on public.alert_events (alert_id);
create unique index alert_events_signal_key on public.alert_events ((payload ->> 'signal_id'))
  where event_type in ('signal_confirmed', 'signal_repeated');

create function private.add_default_settings()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.organization_settings (org_id) values (new.id);
  return null;
end;
$$;

create trigger add_default_settings
  after insert on public.organizations
  for each row execute function private.add_default_settings();

insert into public.organization_settings (org_id) select id from public.organizations;

create function private.is_point_of(target_org_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.points
    where auth_user_id = (select auth.uid()) and org_id = target_org_id and status = 'active'
  );
$$;

create function private.can_see_alert(target_alert_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.alerts a
    join public.points p on p.id = a.point_id
    where a.id = target_alert_id
      and private.is_member(a.org_id)
      and (
        private.can_see_location(p.location_id)
        or a.assigned_to = (select auth.uid())
        or (a.org_notified_at is not null and a.status in ('new', 'acknowledged', 'pending_close'))
      )
  );
$$;

create function private.can_open_alert(target_alert_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  with handling as (
    select p.location_id
    from public.alerts a
    join public.points p on p.id = a.point_id
    where a.assigned_to = (select auth.uid()) and a.status = 'acknowledged'
  )
  select exists (
    select 1
    from public.alerts a
    join public.points p on p.id = a.point_id
    where a.id = target_alert_id
      and private.can_see_alert(a.id)
      and case a.status
        when 'acknowledged' then a.assigned_to = (select auth.uid())
        when 'new' then p.location_id in (select location_id from handling)
        when 'pending_close' then not exists (select 1 from handling where location_id <> p.location_id)
        else false
      end
  );
$$;

create function private.has_alert_in_sight(target_location_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.points p
    join public.alerts a on a.point_id = p.id
    where p.location_id = target_location_id
      and (a.org_notified_at is not null or a.assigned_to = (select auth.uid()))
      and private.can_see_alert(a.id)
  );
$$;

create function private.can_upload_snapshot(object_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.points
    where auth_user_id = (select auth.uid())
      and status = 'active'
      and object_name ~ (
        '^' || org_id || '/' || id || '/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/[0-9]{1,2}[.]jpg$'
      )
  );
$$;

create function private.can_open_snapshot(object_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.alert_snapshots
    where path = object_name and private.can_open_alert(alert_id)
  );
$$;

create function private.lock_current_point()
returns public.points
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller public.points;
begin
  select * into caller from public.points where auth_user_id = (select auth.uid()) for update;

  if caller.id is null then
    raise exception 'only a point can send alerts' using errcode = 'insufficient_privilege';
  end if;
  if caller.status <> 'active' then
    raise exception 'this point is disabled' using errcode = 'insufficient_privilege';
  end if;

  return caller;
end;
$$;

create function private.store_snapshot(
  caller public.points,
  target_alert_id uuid,
  signal_id uuid,
  snapshot_path text,
  evidence_hash text,
  captured_at timestamptz,
  hand_box jsonb
)
returns smallint
language plpgsql
security definer
set search_path = ''
as $$
declare
  max_snapshots constant int := 50;
  folder text := caller.org_id || '/' || caller.id || '/' || signal_id || '/';
  last_seq int;
begin
  if snapshot_path is null or snapshot_path !~ ('^' || folder || '[0-9]{1,2}[.]jpg$') then
    raise exception 'the snapshot is not in the folder of this signal' using errcode = 'check_violation';
  end if;
  if not exists (select 1 from storage.objects o where o.bucket_id = 'snapshots' and o.name = snapshot_path) then
    raise exception 'the snapshot was not uploaded' using errcode = 'check_violation';
  end if;

  select coalesce(max(s.seq), 0) into last_seq
  from public.alert_snapshots s
  where s.alert_id = target_alert_id;

  if last_seq >= max_snapshots then
    return null;
  end if;

  insert into public.alert_snapshots (alert_id, seq, org_id, path, evidence_hash, captured_at, hand_box)
  values (
    target_alert_id,
    last_seq + 1,
    caller.org_id,
    snapshot_path,
    store_snapshot.evidence_hash,
    store_snapshot.captured_at,
    case when store_snapshot.hand_box is not null then jsonb_build_object(
      'x', (store_snapshot.hand_box ->> 'x')::real,
      'y', (store_snapshot.hand_box ->> 'y')::real,
      'w', (store_snapshot.hand_box ->> 'w')::real,
      'h', (store_snapshot.hand_box ->> 'h')::real
    ) end
  );

  return last_seq + 1;
end;
$$;

create function public.submit_alert(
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
    insert into public.alerts (
      id, org_id, point_id, trigger_type, rules_version, detected_at, latitude, longitude, gps_accuracy_m
    )
    values (
      signal_id, caller.org_id, caller.id, preset, submit_alert.rules_version, submit_alert.detected_at,
      case when in_vehicle then submit_alert.latitude end,
      case when in_vehicle then submit_alert.longitude end,
      case when in_vehicle then submit_alert.gps_accuracy_m end
    );
  end if;

  insert into public.alert_events (org_id, alert_id, event_type, payload)
  values (
    caller.org_id,
    target_alert_id,
    case when is_repeated then 'signal_repeated' else 'signal_confirmed' end,
    jsonb_build_object('signal_id', signal_id, 'detected_at', submit_alert.detected_at)
  );

  if is_repeated and in_vehicle and submit_alert.latitude is not null then
    update public.alerts a
    set latitude = submit_alert.latitude,
      longitude = submit_alert.longitude,
      gps_accuracy_m = submit_alert.gps_accuracy_m
    where a.id = target_alert_id and a.detected_at < submit_alert.detected_at;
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

create function public.add_alert_snapshot(
  signal_id uuid,
  snapshot_path text,
  evidence_hash text,
  captured_at timestamptz,
  hand_box jsonb default null
)
returns smallint
language plpgsql
security definer
set search_path = ''
as $$
declare
  burst_window constant interval := interval '10 seconds';
  caller public.points := private.lock_current_point();
  signal record;
  existing_seq smallint;
begin
  select e.alert_id, (e.payload ->> 'detected_at')::timestamptz as detected_at into signal
  from public.alert_events e
  join public.alerts a on a.id = e.alert_id
  where e.payload ->> 'signal_id' = add_alert_snapshot.signal_id::text
    and e.event_type in ('signal_confirmed', 'signal_repeated')
    and a.point_id = caller.id;
  if signal.alert_id is null then
    raise exception 'this signal has no alert' using errcode = 'PT404';
  end if;

  select s.seq into existing_seq
  from public.alert_snapshots s
  where s.path = snapshot_path and s.alert_id = signal.alert_id;
  if existing_seq is not null then
    return existing_seq;
  end if;

  if captured_at is null
    or captured_at not between signal.detected_at - burst_window and signal.detected_at + burst_window then
    raise exception 'the snapshot is not from the burst of this signal' using errcode = 'check_violation';
  end if;

  return private.store_snapshot(
    caller, signal.alert_id, signal_id, snapshot_path, add_alert_snapshot.evidence_hash,
    add_alert_snapshot.captured_at, add_alert_snapshot.hand_box
  );
end;
$$;

grant execute on function
  private.is_point_of(uuid),
  private.can_see_alert(uuid),
  private.can_open_alert(uuid),
  private.has_alert_in_sight(uuid),
  private.can_upload_snapshot(text),
  private.can_open_snapshot(text),
  public.submit_alert(
    uuid, text, text, timestamptz, text, text, jsonb, double precision, double precision, double precision
  ),
  public.add_alert_snapshot(uuid, text, text, timestamptz, jsonb)
to authenticated;

alter table public.organization_settings enable row level security;
alter table public.alerts enable row level security;
alter table public.alert_snapshots enable row level security;
alter table public.alert_events enable row level security;

grant select on
  public.organization_settings,
  public.alerts,
  public.alert_snapshots,
  public.alert_events
to authenticated;

create policy "members and points read the settings of their organization"
  on public.organization_settings for select to authenticated
  using (private.is_member(org_id) or private.is_point_of(org_id));

create policy "members read the alerts of their units and the ones sent to every unit"
  on public.alerts for select to authenticated
  using (private.can_see_alert(id));

create policy "only who can open an alert reads its snapshots"
  on public.alert_snapshots for select to authenticated
  using (private.can_open_alert(alert_id));

create policy "who sees an alert reads its signals and who opens it reads its history"
  on public.alert_events for select to authenticated
  using (
    private.can_open_alert(alert_id)
    or (event_type in ('signal_confirmed', 'signal_repeated') and private.can_see_alert(alert_id))
  );

create policy "members read the location of an alert from another unit"
  on public.locations for select to authenticated
  using (private.has_alert_in_sight(id));

create policy "members read the point of an alert from another unit"
  on public.points for select to authenticated
  using (private.has_alert_in_sight(location_id));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('snapshots', 'snapshots', false, 1048576, array['image/jpeg']);

create policy "a point uploads snapshots only to its own folder"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'snapshots' and private.can_upload_snapshot(name));

create policy "only who can open an alert reads its image files"
  on storage.objects for select to authenticated
  using (bucket_id = 'snapshots' and private.can_open_snapshot(name));

alter publication supabase_realtime add table public.alerts, public.alert_snapshots, public.alert_events;
