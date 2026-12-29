import { supabase } from '@/shared/lib/supabase.ts'
import type { Tables } from '@/shared/lib/database.types.ts'
import { answerFromCamera, mockNow, mockScenes, takenByOthers } from './alerts-mock.ts'
import type {
  Alert,
  AlertDetails,
  AlertEvent,
  AlertOutcome,
  AlertsData,
  NewAlertEvent,
  Operator,
  SampleOptions,
  SampleScene,
  Snapshot,
  TakenAlert,
} from './alerts.ts'

const TIMELINE_HOURS = 24
const PREVIOUS_ALERTS_MAX = 20
const LOAD_TIMEOUT_MS = 10_000

let simulation: { startedAt: number; pace: number } | null = null

export function currentTime(): Date {
  if (!simulation) return new Date()
  return new Date(mockNow.getTime() + (Date.now() - simulation.startedAt) * simulation.pace)
}

export function loadScene(scene: SampleScene, pace: SampleOptions['pace']): AlertsData {
  simulation = { startedAt: Date.now(), pace }
  return mockScenes[scene]
}

const dateOrNull = (value: string | null) => (value === null ? null : new Date(value))

function toAlert(row: Tables<'alerts'>): Alert {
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
  const since = new Date(Date.now() - TIMELINE_HOURS * 3_600_000).toISOString()
  const { data } = await supabase()
    .from('alerts')
    .select('*')
    .or(`status.in.(new,acknowledged,pending_close),created_at.gte.${since}`)
    .order('created_at', { ascending: false })
    .abortSignal(AbortSignal.timeout(LOAD_TIMEOUT_MS))
    .throwOnError()
  return data.map(toAlert)
}

export function subscribeToAlerts(callback: () => void): () => void {
  const channel = supabase()
    .channel(`alerts-${crypto.randomUUID()}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'alerts' }, callback)
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') callback()
    })
  return () => void supabase().removeChannel(channel)
}

export async function loadDetails(id: string): Promise<AlertDetails> {
  const { data: alert } = await supabase()
    .from('alerts')
    .select('point_id, latitude, longitude, gps_accuracy_m')
    .eq('id', id)
    .single()
    .throwOnError()
  const [signals, previous] = await Promise.all([
    supabase()
      .from('alert_events')
      .select('event_type, recorded_at')
      .eq('alert_id', id)
      .in('event_type', ['signal_confirmed', 'signal_repeated'])
      .order('id')
      .throwOnError(),
    supabase()
      .from('alerts')
      .select('id, created_at, status')
      .eq('point_id', alert.point_id)
      .neq('id', id)
      .in('status', ['ended', 'dismissed'])
      .order('created_at', { ascending: false })
      .limit(PREVIOUS_ALERTS_MAX)
      .throwOnError(),
  ])
  const { latitude, longitude, gps_accuracy_m } = alert

  return {
    snapshots: [],
    events: signals.data.map(({ event_type, recorded_at }) => ({
      type: event_type as AlertEvent['type'],
      at: new Date(recorded_at),
    })),
    gps:
      latitude === null || longitude === null ? null : { latitude, longitude, accuracyMeters: gps_accuracy_m ?? 0 },
    previous: previous.data.map(({ id: previousId, created_at, status }) => ({
      id: previousId,
      at: new Date(created_at),
      outcome: status as AlertOutcome,
    })),
  }
}

export async function recordEvents(
  _alertId: string,
  events: NewAlertEvent[],
  userName?: string,
): Promise<AlertEvent[]> {
  return events.map((event) => ({ ...event, at: currentTime(), userName }))
}

export async function takeAlert(alert: Alert, operator: Operator): Promise<TakenAlert> {
  const other = takenByOthers[alert.id]
  return {
    alert: { ...alert, status: 'acknowledged', assignedTo: (other ?? operator).id, assignedAt: currentTime() },
    takenBy: other?.name ?? null,
  }
}

export async function joinCase(alert: Alert, inHands: Alert): Promise<Alert[]> {
  const { assignedTo, assignedAt, helpCalledAt, confirmedAt } = inHands
  const caseId = inHands.caseId ?? inHands.id
  return [
    { ...inHands, caseId },
    { ...alert, status: 'acknowledged', assignedTo, assignedAt, helpCalledAt, confirmedAt, caseId },
  ]
}

export async function returnToUnit(alert: Alert): Promise<Alert> {
  return {
    ...alert,
    status: 'new',
    caseId: null,
    assignedTo: null,
    assignedAt: null,
    helpCalledAt: null,
    confirmedAt: null,
    waitingSince: currentTime(),
    unitNotifiedAt: null,
    orgNotifiedAt: null,
  }
}

export async function notifyUnit(alert: Alert): Promise<Alert> {
  return { ...alert, unitNotifiedAt: currentTime() }
}

export async function notifyOrganization(alert: Alert): Promise<Alert> {
  return { ...alert, orgNotifiedAt: currentTime() }
}

export async function markHelpCalled(alerts: Alert[]): Promise<Alert[]> {
  return alerts.map((alert) => ({ ...alert, helpCalledAt: currentTime() }))
}

export async function confirmHandling(alerts: Alert[]): Promise<Alert[]> {
  return alerts.map((alert) => ({ ...alert, confirmedAt: currentTime() }))
}

export async function requestSnapshot(alert: Alert): Promise<Snapshot> {
  const url = await answerFromCamera(alert)
  const capturedAt = currentTime()
  return { id: `${alert.id}-${capturedAt.getTime()}`, url, capturedAt, handBox: null, requested: true }
}

export async function finishAlerts(alerts: Alert[], outcome: AlertOutcome): Promise<Alert[]> {
  return alerts.map((alert) => ({ ...alert, status: outcome }))
}
