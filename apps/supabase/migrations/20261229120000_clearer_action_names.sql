drop function public.record_help_called(uuid, text);
drop function public.add_requested_snapshot(uuid, text, text, timestamptz);
drop function public.join_case(uuid);
drop function public.split_case(uuid);
drop function public.confirm_handling(uuid);
drop function public.leave_case();

create function public.record_emergency_call(alert_id uuid, called_number text)
returns setof public.alerts
language plpgsql
security definer
set search_path = ''
as $$
declare
  operator_id uuid := private.lock_operator();
  in_hands uuid[] := private.lock_own_case(record_emergency_call.alert_id, operator_id);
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

create function public.send_requested_snapshot(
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
  where e.payload ->> 'request_id' = send_requested_snapshot.request_id::text
    and e.event_type = 'snapshot_requested'
    and a.point_id = caller.id
  for share of a;
  if request.alert_id is null then
    raise exception 'nobody requested this image' using errcode = 'PT404';
  end if;

  select s.seq into existing_seq
  from public.alert_snapshots s
  where s.request_id = send_requested_snapshot.request_id;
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
    caller, request.alert_id, request_id, snapshot_path, send_requested_snapshot.evidence_hash,
    send_requested_snapshot.captured_at, null, request_id
  );
end;
$$;

create function public.mark_as_same_case(alert_id uuid)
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
  where a.id = mark_as_same_case.alert_id and private.can_see_alert(a.id)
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

create function public.mark_as_another_case(alert_id uuid)
returns setof public.alerts
language plpgsql
security definer
set search_path = ''
as $$
declare
  operator_id uuid := private.lock_operator();
  in_hands uuid[] := private.lock_own_case(mark_as_another_case.alert_id, operator_id);
  remaining uuid[] := array_remove(in_hands, mark_as_another_case.alert_id);
  first_remaining public.alerts := private.first_of_case(remaining);
begin
  if first_remaining.id is null then
    raise exception 'this case has a single alert' using errcode = 'PT409';
  end if;

  perform private.record_event(
    array[first_remaining.id], 'case_split', operator_id, jsonb_build_object('alert_id', mark_as_another_case.alert_id)
  );
  perform private.record_event(array[mark_as_another_case.alert_id], 'case_split', operator_id);
  perform private.return_to_unit(array[mark_as_another_case.alert_id]);

  return query select a.* from public.alerts a where a.id = any (in_hands);
end;
$$;

create function public.keep_handling_case(alert_id uuid)
returns setof public.alerts
language plpgsql
security definer
set search_path = ''
as $$
declare
  operator_id uuid := private.lock_operator();
  in_hands uuid[] := private.lock_own_case(keep_handling_case.alert_id, operator_id);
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

create function public.leave_case_open()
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

grant execute on function
  public.record_emergency_call(uuid, text),
  public.send_requested_snapshot(uuid, text, text, timestamptz),
  public.mark_as_same_case(uuid),
  public.mark_as_another_case(uuid),
  public.keep_handling_case(uuid),
  public.leave_case_open()
to authenticated;
