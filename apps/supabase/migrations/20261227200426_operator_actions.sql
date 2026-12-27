alter table public.alerts add column confirmed_at timestamptz;

alter table public.alert_snapshots add column request_id uuid unique;

create unique index alert_events_request_key on public.alert_events ((payload ->> 'request_id'))
  where event_type = 'snapshot_requested';

create function private.is_alert_of_current_point(target_alert_id uuid)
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
    where a.id = target_alert_id and p.auth_user_id = (select auth.uid()) and p.status = 'active'
  );
$$;

create function private.lock_operator()
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  operator_id uuid := auth.uid();
begin
  if not exists (select 1 from public.memberships m where m.user_id = operator_id) then
    raise exception 'only an operator can handle alerts' using errcode = 'insufficient_privilege';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(operator_id::text, 0));
  return operator_id;
end;
$$;

create function private.lock_alerts_in_hands(operator_id uuid)
returns uuid[]
language sql
security definer
set search_path = ''
as $$
  select coalesce(array_agg(own.id), '{}')
  from (
    select a.id
    from public.alerts a
    where a.assigned_to = operator_id and a.status = 'acknowledged' and private.is_member(a.org_id)
    order by a.id
    for update
  ) own;
$$;

create function private.lock_own_case(target_alert_id uuid, operator_id uuid)
returns uuid[]
language plpgsql
security definer
set search_path = ''
as $$
declare
  in_hands uuid[] := private.lock_alerts_in_hands(operator_id);
begin
  if target_alert_id is null or target_alert_id <> all (in_hands) then
    raise exception 'you are not handling this alert' using errcode = 'PT409';
  end if;
  return in_hands;
end;
$$;

create function private.first_of_case(alert_ids uuid[])
returns public.alerts
language sql
stable
security definer
set search_path = ''
as $$
  select a.*
  from public.alerts a
  where a.id = any (alert_ids)
  order by (a.id = a.case_id) desc nulls last, a.created_at, a.id
  limit 1;
$$;

create function private.record_event(
  alert_ids uuid[],
  event_type text,
  actor_id uuid default null,
  payload jsonb default '{}'
)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.alert_events (org_id, alert_id, actor_id, event_type, payload)
  select a.org_id, a.id, record_event.actor_id, record_event.event_type, record_event.payload
  from public.alerts a
  where a.id = any (alert_ids)
  order by a.created_at, a.id;
$$;

create function private.return_to_unit(alert_ids uuid[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.alerts a
  set status = 'new',
    case_id = null,
    assigned_to = null,
    assigned_at = null,
    operator_seen_at = null,
    confirmed_at = null,
    help_called_at = null,
    waiting_since = now(),
    unit_notified_at = null,
    org_notified_at = null
  where a.id = any (alert_ids);

  perform private.record_event(alert_ids, 'returned_to_unit');
end;
$$;

drop function private.store_snapshot(public.points, uuid, uuid, text, text, timestamptz, jsonb);

create function private.store_snapshot(
  caller public.points,
  target_alert_id uuid,
  folder_id uuid,
  snapshot_path text,
  evidence_hash text,
  captured_at timestamptz,
  hand_box jsonb,
  request_id uuid default null
)
returns smallint
language plpgsql
security definer
set search_path = ''
as $$
declare
  max_snapshots constant int := 50;
  folder text := caller.org_id || '/' || caller.id || '/' || folder_id || '/';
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

  insert into public.alert_snapshots (
    alert_id, seq, org_id, path, evidence_hash, captured_at, hand_box, request_id
  )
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
    ) end,
    store_snapshot.request_id
  );

  return last_seq + 1;
end;
$$;

create function public.take_alert(alert_id uuid)
returns public.alerts
language plpgsql
security definer
set search_path = ''
as $$
declare
  operator_id uuid := private.lock_operator();
  target public.alerts;
  taken_ids uuid[];
begin
  select a.* into target
  from public.alerts a
  where a.id = take_alert.alert_id and private.can_see_alert(a.id)
  for update;

  if target.id is null then
    raise exception 'this alert does not exist' using errcode = 'PT404';
  end if;
  if target.status not in ('new', 'pending_close') then
    return target;
  end if;
  if private.lock_alerts_in_hands(operator_id) <> '{}' then
    raise exception 'you are already handling a case' using errcode = 'PT409';
  end if;

  with taken as (
    update public.alerts a
    set status = 'acknowledged',
      assigned_to = operator_id,
      assigned_at = now(),
      operator_seen_at = now(),
      confirmed_at = null
    where a.id = target.id
      or (target.status = 'pending_close' and a.status = 'pending_close' and a.case_id = target.case_id)
    returning a.id
  )
  select array_agg(id) into taken_ids from taken;

  perform private.record_event(taken_ids, 'acknowledged', operator_id);
  if target.status = 'new' then
    perform private.record_event(taken_ids, 'snapshots_viewed', operator_id);
  end if;

  select a.* into target from public.alerts a where a.id = target.id;
  return target;
end;
$$;

create function public.record_snapshots_viewed(alert_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.can_open_alert(alert_id) then
    raise exception 'you cannot open this alert' using errcode = 'insufficient_privilege';
  end if;

  perform private.record_event(array[alert_id], 'snapshots_viewed', auth.uid());
end;
$$;

create function public.join_case(alert_id uuid)
returns setof public.alerts
language plpgsql
security definer
set search_path = ''
as $$
declare
  operator_id uuid := private.lock_operator();
  in_hands uuid[] := private.lock_alerts_in_hands(operator_id);
  first_alert public.alerts := private.first_of_case(in_hands);
  target public.alerts;
begin
  if first_alert.id is null then
    raise exception 'you are not handling a case' using errcode = 'PT409';
  end if;

  select a.* into target
  from public.alerts a
  where a.id = join_case.alert_id and private.can_see_alert(a.id)
  for update;

  if target.id is null then
    raise exception 'this alert does not exist' using errcode = 'PT404';
  end if;
  if target.status <> 'new' then
    raise exception 'this alert is no longer waiting' using errcode = 'PT409';
  end if;
  if (select p.location_id from public.points p where p.id = target.point_id)
    <> (select p.location_id from public.points p where p.id = first_alert.point_id) then
    raise exception 'only alerts from the same location can share a case' using errcode = 'PT409';
  end if;

  update public.alerts a
  set case_id = coalesce(first_alert.case_id, first_alert.id)
  where a.id = any (in_hands);

  update public.alerts a
  set status = 'acknowledged',
    case_id = coalesce(first_alert.case_id, first_alert.id),
    assigned_to = operator_id,
    assigned_at = first_alert.assigned_at,
    operator_seen_at = now(),
    confirmed_at = first_alert.confirmed_at,
    help_called_at = first_alert.help_called_at
  where a.id = target.id;

  perform private.record_event(
    array[first_alert.id], 'case_joined', operator_id, jsonb_build_object('alert_id', target.id)
  );
  perform private.record_event(array[target.id], 'acknowledged', operator_id);

  return query select a.* from public.alerts a where a.id = any (in_hands || target.id);
end;
$$;

create function public.split_case(alert_id uuid)
returns setof public.alerts
language plpgsql
security definer
set search_path = ''
as $$
declare
  operator_id uuid := private.lock_operator();
  in_hands uuid[] := private.lock_own_case(split_case.alert_id, operator_id);
  remaining uuid[] := array_remove(in_hands, split_case.alert_id);
  first_remaining public.alerts := private.first_of_case(remaining);
begin
  if first_remaining.id is null then
    raise exception 'this case has a single alert' using errcode = 'PT409';
  end if;

  perform private.record_event(
    array[first_remaining.id], 'case_split', operator_id, jsonb_build_object('alert_id', split_case.alert_id)
  );
  perform private.record_event(array[split_case.alert_id], 'case_split', operator_id);
  perform private.return_to_unit(array[split_case.alert_id]);

  return query select a.* from public.alerts a where a.id = any (in_hands);
end;
$$;

create function public.record_help_called(alert_id uuid, called_number text)
returns setof public.alerts
language plpgsql
security definer
set search_path = ''
as $$
declare
  operator_id uuid := private.lock_operator();
  in_hands uuid[] := private.lock_own_case(record_help_called.alert_id, operator_id);
begin
  if called_number is null or called_number not in ('190', '192', '193') then
    raise exception 'unknown emergency number' using errcode = 'check_violation';
  end if;

  update public.alerts a
  set help_called_at = coalesce(a.help_called_at, now()),
    confirmed_at = now(),
    operator_seen_at = now()
  where a.id = any (in_hands);

  perform private.record_event(
    in_hands, 'police_called', operator_id, jsonb_build_object('called_number', called_number)
  );

  return query select a.* from public.alerts a where a.id = any (in_hands);
end;
$$;

create function public.confirm_handling(alert_id uuid)
returns setof public.alerts
language plpgsql
security definer
set search_path = ''
as $$
declare
  operator_id uuid := private.lock_operator();
  in_hands uuid[] := private.lock_own_case(confirm_handling.alert_id, operator_id);
begin
  update public.alerts a
  set confirmed_at = now(), operator_seen_at = now()
  where a.id = any (in_hands) and a.help_called_at is not null;

  if not found then
    raise exception 'call for help or end the alert to keep it' using errcode = 'PT409';
  end if;

  return query select a.* from public.alerts a where a.id = any (in_hands);
end;
$$;

create function public.finish_case(alert_id uuid, outcome text)
returns setof public.alerts
language plpgsql
security definer
set search_path = ''
as $$
declare
  operator_id uuid := private.lock_operator();
  in_hands uuid[] := private.lock_own_case(finish_case.alert_id, operator_id);
begin
  if outcome is null or outcome not in ('ended', 'dismissed') then
    raise exception 'unknown outcome' using errcode = 'check_violation';
  end if;

  update public.alerts a
  set status = outcome, ended_at = now()
  where a.id = any (in_hands);

  perform private.record_event(in_hands, outcome, operator_id);

  return query select a.* from public.alerts a where a.id = any (in_hands);
end;
$$;

create function public.leave_case()
returns setof public.alerts
language plpgsql
security definer
set search_path = ''
as $$
declare
  operator_id uuid := private.lock_operator();
  in_hands uuid[] := private.lock_alerts_in_hands(operator_id);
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

  return query select a.* from public.alerts a where a.id = any (in_hands);
end;
$$;

create function public.request_snapshot(alert_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  answer_time constant interval := interval '15 seconds';
  operator_id uuid := private.lock_operator();
  request_id uuid := gen_random_uuid();
begin
  perform private.lock_own_case(request_snapshot.alert_id, operator_id);

  if (
    select count(s.request_id) from public.alert_snapshots s where s.alert_id = request_snapshot.alert_id
  ) >= (
    select o.extra_snapshots_max
    from public.organization_settings o
    join public.alerts a on a.org_id = o.org_id
    where a.id = request_snapshot.alert_id
  ) then
    raise exception 'this alert already has every extra image' using errcode = 'PT409';
  end if;

  if exists (
    select 1
    from public.alert_events e
    where e.alert_id = request_snapshot.alert_id
      and e.event_type = 'snapshot_requested'
      and e.recorded_at > now() - answer_time
      and not exists (
        select 1 from public.alert_snapshots s where s.request_id = (e.payload ->> 'request_id')::uuid
      )
  ) then
    raise exception 'the camera is still answering the last request' using errcode = 'PT409';
  end if;

  perform private.record_event(
    array[request_snapshot.alert_id], 'snapshot_requested', operator_id, jsonb_build_object('request_id', request_id)
  );

  return request_id;
end;
$$;

create function public.add_requested_snapshot(
  request_id uuid,
  snapshot_path text,
  evidence_hash text,
  captured_at timestamptz
)
returns smallint
language plpgsql
security definer
set search_path = ''
as $$
declare
  request_lifetime constant interval := interval '1 minute';
  caller public.points := private.lock_current_point();
  request record;
  existing_seq smallint;
begin
  select a.id as alert_id, a.org_id, a.status, e.recorded_at into request
  from public.alert_events e
  join public.alerts a on a.id = e.alert_id
  where e.payload ->> 'request_id' = add_requested_snapshot.request_id::text
    and e.event_type = 'snapshot_requested'
    and a.point_id = caller.id
  for share of a;
  if request.alert_id is null then
    raise exception 'nobody requested this image' using errcode = 'PT404';
  end if;

  select s.seq into existing_seq
  from public.alert_snapshots s
  where s.request_id = add_requested_snapshot.request_id;
  if existing_seq is not null then
    return existing_seq;
  end if;

  if request.status <> 'acknowledged' or now() > request.recorded_at + request_lifetime then
    raise exception 'this request is no longer open' using errcode = 'PT409';
  end if;
  if captured_at is null
    or captured_at not between request.recorded_at - request_lifetime and now() + request_lifetime then
    raise exception 'the image was not taken for this request' using errcode = 'check_violation';
  end if;
  if (
    select count(s.request_id) from public.alert_snapshots s where s.alert_id = request.alert_id
  ) >= (
    select o.extra_snapshots_max from public.organization_settings o where o.org_id = request.org_id
  ) then
    raise exception 'this alert already has every extra image' using errcode = 'PT409';
  end if;

  return private.store_snapshot(
    caller, request.alert_id, request_id, snapshot_path, add_requested_snapshot.evidence_hash,
    add_requested_snapshot.captured_at, null, request_id
  );
end;
$$;

grant execute on function
  private.is_alert_of_current_point(uuid),
  public.take_alert(uuid),
  public.record_snapshots_viewed(uuid),
  public.join_case(uuid),
  public.split_case(uuid),
  public.record_help_called(uuid, text),
  public.confirm_handling(uuid),
  public.finish_case(uuid, text),
  public.leave_case(),
  public.request_snapshot(uuid),
  public.add_requested_snapshot(uuid, text, text, timestamptz)
to authenticated;

create policy "a point reads the image requests of its own alerts"
  on public.alert_events for select to authenticated
  using (event_type = 'snapshot_requested' and private.is_alert_of_current_point(alert_id));
