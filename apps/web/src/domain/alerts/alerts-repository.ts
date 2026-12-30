import { adjustClock, currentTime, deviceTime } from '@/shared/lib/clock.ts'
import { supabase } from '@/shared/lib/supabase.ts'
import type { Tables } from '@/shared/lib/database.types.ts'
import type { Alert, AlertDetails, AlertEvent, AlertEventType, AlertOutcome, Snapshot } from './alerts.ts'

const TIMELINE_HOURS = 24
const PREVIOUS_ALERTS_MAX = 20
const TIMEOUT_MS = 5_000
const IMAGE_TIMEOUT_MS = 10_000
const SNAPSHOTS_BUCKET = 'snapshots'
const ALERT_SUMMARY =
  'id, point_id, status, assigned_to, case_id, detected_at, created_at, waiting_since, unit_notified_at, org_notified_at, assigned_at, help_called_at, confirmed_at'

const historyEvents: AlertEventType[] = [
  'signal_confirmed',
  'signal_repeated',
  'acknowledged',
  'snapshots_viewed',
  'police_called',
  'operator_left',
  'case_joined',
  'case_split',
  'snapshot_requested',
  'unit_notified',
  'org_notified',
  'returned_to_unit',
]

const operatorNames = new Map<string, string>()

const timeout = () => AbortSignal.timeout(TIMEOUT_MS)

export { currentTime }

export async function syncClock(): Promise<void> {
  const askedAt = deviceTime()
  const { data } = await supabase().rpc('server_time').abortSignal(timeout()).throwOnError()
  adjustClock(new Date(data), askedAt)
}

const dateOrNull = (value: string | null) => (value === null ? null : new Date(value))

type AlertSummary = Omit<
  Tables<'alerts'>,
  'org_id' | 'trigger_type' | 'rules_version' | 'operator_seen_at' | 'ended_at'
>

function toAlert(row: AlertSummary): Alert {
  return {
    id: row.id,
    pointId: row.point_id,
    status: row.status as Alert['status'],
    assignedTo: row.assigned_to,
    caseId: row.case_id,
    detectedAt: new Date(row.detected_at),
    createdAt: new Date(row.created_at),
    waitingSince: new Date(row.waiting_since),
    unitNotifiedAt: dateOrNull(row.unit_notified_at),
    orgNotifiedAt: dateOrNull(row.org_notified_at),
    assignedAt: dateOrNull(row.assigned_at),
    helpCalledAt: dateOrNull(row.help_called_at),
    confirmedAt: dateOrNull(row.confirmed_at),
    fromOtherUnit: false,
  }
}

export async function loadAlerts(): Promise<Alert[]> {
  const since = new Date(currentTime().getTime() - TIMELINE_HOURS * 3_600_000).toISOString()
  const { data } = await supabase()
    .from('alerts')
    .select(ALERT_SUMMARY)
    .or(`status.in.(new,acknowledged,pending_close),created_at.gte.${since}`)
    .order('created_at', { ascending: false })
    .abortSignal(timeout())
    .throwOnError()
  return data.map(toAlert)
}

export function subscribeToAlerts(callback: () => void): () => void {
  const channel = supabase()
    .channel(`alerts-${crypto.randomUUID()}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'alerts' }, callback)
    .subscribe(() => callback())
  window.addEventListener('online', callback)
  window.addEventListener('offline', callback)
  return () => {
    window.removeEventListener('online', callback)
    window.removeEventListener('offline', callback)
    void supabase().removeChannel(channel)
  }
}

export function subscribeToDetails(id: string, callback: () => void): () => void {
  const added = { event: 'INSERT', schema: 'public', filter: `alert_id=eq.${id}` } as const
  const channel = supabase()
    .channel(`alert-${crypto.randomUUID()}`)
    .on('postgres_changes', { ...added, table: 'alert_events' }, callback)
    .on('postgres_changes', { ...added, table: 'alert_snapshots' }, callback)
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') callback()
    })
  return () => void supabase().removeChannel(channel)
}

async function loadNames(ids: string[]): Promise<void> {
  const unknown = ids.filter((id) => !operatorNames.has(id))
  if (unknown.length === 0) return
  const { data } = await supabase()
    .from('profiles')
    .select('id, full_name')
    .in('id', unknown)
    .abortSignal(timeout())
    .throwOnError()
  for (const { id, full_name } of data) operatorNames.set(id, full_name)
}

export async function operatorName(id: string): Promise<string | null> {
  await loadNames([id])
  return operatorNames.get(id) ?? null
}

async function imageUrl(path: string, images: Map<string, string>): Promise<string | null> {
  const known = images.get(path)
  if (known) return known
  const { data } = await supabase()
    .storage.from(SNAPSHOTS_BUCKET)
    .download(path, {}, { signal: AbortSignal.timeout(IMAGE_TIMEOUT_MS) })
    .catch(() => ({ data: null }))
  if (!data) return null
  const url = URL.createObjectURL(data)
  images.set(path, url)
  return url
}

async function toSnapshot(row: Tables<'alert_snapshots'>, images: Map<string, string>): Promise<Snapshot | null> {
  const url = await imageUrl(row.path, images)
  const box = row.hand_box as { x: number; y: number; w: number; h: number } | null
  return (
    url && {
      id: `${row.alert_id}-${row.seq}`,
      url,
      capturedAt: new Date(row.captured_at),
      handBox: box && { x: box.x, y: box.y, width: box.w, height: box.h },
      requestId: row.request_id,
    }
  ) || null
}

function toEvent(row: Pick<Tables<'alert_events'>, 'event_type' | 'recorded_at' | 'actor_id' | 'payload'>): AlertEvent {
  const { called_number, request_id } = row.payload as { called_number?: string; request_id?: string }
  return {
    type: row.event_type as AlertEventType,
    at: new Date(row.recorded_at),
    userName: row.actor_id ? operatorNames.get(row.actor_id) : undefined,
    calledNumber: called_number,
    requestId: request_id,
  }
}

export async function loadDetails(id: string, images: Map<string, string>): Promise<AlertDetails> {
  const { data: alert } = await supabase()
    .from('alerts')
    .select('point_id')
    .eq('id', id)
    .abortSignal(timeout())
    .single()
    .throwOnError()
  const [snapshots, events, position, previous] = await Promise.all([
    supabase().from('alert_snapshots').select('*').eq('alert_id', id).order('captured_at').abortSignal(timeout()).throwOnError(),
    supabase()
      .from('alert_events')
      .select('event_type, recorded_at, actor_id, payload')
      .eq('alert_id', id)
      .in('event_type', historyEvents)
      .order('id')
      .abortSignal(timeout())
      .throwOnError(),
    supabase()
      .from('alert_positions')
      .select('latitude, longitude, gps_accuracy_m')
      .eq('alert_id', id)
      .abortSignal(timeout())
      .maybeSingle()
      .throwOnError(),
    supabase()
      .from('alerts')
      .select('id, created_at, status')
      .eq('point_id', alert.point_id)
      .neq('id', id)
      .in('status', ['ended', 'dismissed'])
      .order('created_at', { ascending: false })
      .limit(PREVIOUS_ALERTS_MAX)
      .abortSignal(timeout())
      .throwOnError(),
  ])
  const [loaded] = await Promise.all([
    Promise.all(snapshots.data.map((row) => toSnapshot(row, images))),
    loadNames([...new Set(events.data.flatMap(({ actor_id }) => actor_id ?? []))]),
  ])
  const gps = position.data

  return {
    snapshots: loaded.filter((snapshot) => snapshot !== null),
    events: events.data.map(toEvent),
    gps: gps && { latitude: gps.latitude, longitude: gps.longitude, accuracyMeters: gps.gps_accuracy_m ?? 0 },
    previous: previous.data.map(({ id: previousId, created_at, status }) => ({
      id: previousId,
      at: new Date(created_at),
      outcome: status as AlertOutcome,
    })),
  }
}

export async function takeAlert(id: string): Promise<Alert> {
  const { data } = await supabase().rpc('take_alert', { alert_id: id }).abortSignal(timeout()).throwOnError()
  return toAlert(data)
}

export async function recordSnapshotsViewed(id: string): Promise<void> {
  await supabase().rpc('record_snapshots_viewed', { alert_id: id }).abortSignal(timeout()).throwOnError()
}

export async function markAsSameCase(id: string): Promise<Alert[]> {
  const { data } = await supabase().rpc('mark_as_same_case', { alert_id: id }).abortSignal(timeout()).throwOnError()
  return data.map(toAlert)
}

export async function markAsAnotherCase(id: string): Promise<Alert[]> {
  const { data } = await supabase().rpc('mark_as_another_case', { alert_id: id }).abortSignal(timeout()).throwOnError()
  return data.map(toAlert)
}

export async function recordEmergencyCall(id: string, calledNumber: string): Promise<Alert[]> {
  const { data } = await supabase()
    .rpc('record_emergency_call', { alert_id: id, called_number: calledNumber })
    .abortSignal(timeout())
    .throwOnError()
  return data.map(toAlert)
}

export async function keepHandlingCase(id: string): Promise<Alert[]> {
  const { data } = await supabase().rpc('keep_handling_case', { alert_id: id }).abortSignal(timeout()).throwOnError()
  return data.map(toAlert)
}

export async function finishCase(id: string, outcome: AlertOutcome): Promise<Alert[]> {
  const { data } = await supabase().rpc('finish_case', { alert_id: id, outcome }).abortSignal(timeout()).throwOnError()
  return data.map(toAlert)
}

export async function leaveCaseOpen(): Promise<Alert[]> {
  const { data } = await supabase().rpc('leave_case_open').abortSignal(timeout()).throwOnError()
  return data.map(toAlert)
}

export async function requestSnapshot(id: string): Promise<void> {
  await supabase().rpc('request_snapshot', { alert_id: id }).abortSignal(timeout()).throwOnError()
}
