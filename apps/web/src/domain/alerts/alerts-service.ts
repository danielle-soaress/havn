import type { Point } from '../points/points.ts'
import * as alertsRepository from './alerts-repository.ts'
import type {
  Alert,
  AlertDetails,
  AlertEvent,
  AlertOutcome,
  AlertsData,
  HandlingCheck,
  HistoryItem,
  NewAlertEvent,
  Operator,
  PointStatus,
  SampleOptions,
  Snapshot,
  TakenAlert,
  TimeLimitChange,
  TimeLimitEvent,
} from './alerts.ts'

const LATE_ALERT_MINUTES = 5
const CLOSE_TIMES_SECONDS = 60
const UNIT_NOTICE_MINUTES = 3
const ORG_NOTICE_MINUTES = 5
const RETURN_WARNING_MINUTES = 2

const EXTRA_SNAPSHOTS_MAX = 3
const SNAPSHOT_TIMEOUT_MS = 15_000
const REFRESH_MS = 30_000

export const RESOLVE_MINUTES = 10

const minutesBetween = (start: Date, end: Date) => (end.getTime() - start.getTime()) / 60_000

export function isLate(alert: Alert, lateAlertMinutes = LATE_ALERT_MINUTES): boolean {
  return alert.createdAt.getTime() - alert.detectedAt.getTime() > lateAlertMinutes * 60_000
}

export function showsBothTimes(alert: Alert): boolean {
  return Math.abs(alert.createdAt.getTime() - alert.detectedAt.getTime()) >= CLOSE_TIMES_SECONDS * 1000
}

export function secondsFromSignal(snapshot: Snapshot, alert: Alert): number {
  return Math.round((snapshot.capturedAt.getTime() - alert.detectedAt.getTime()) / 1000)
}

export function signalSnapshot(snapshots: Snapshot[], alert: Alert): Snapshot | undefined {
  return snapshots.toSorted(
    (a, b) => Math.abs(secondsFromSignal(a, alert)) - Math.abs(secondsFromSignal(b, alert)),
  )[0]
}

export function alertsTimeline(alerts: Alert[]): Alert[] {
  return alerts.toSorted((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
}

export function waitingAlerts(alerts: Alert[]): Alert[] {
  return alerts
    .filter((alert) => alert.status === 'new')
    .toSorted((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
}

export function isHandledBy(alert: Alert, operatorId: string): boolean {
  return alert.status === 'acknowledged' && alert.assignedTo === operatorId
}

export function alertInHands(alerts: Alert[], operatorId: string): Alert | undefined {
  const handled = alerts.filter((alert) => isHandledBy(alert, operatorId))
  return handled.find(({ id, caseId }) => id === caseId) ?? handled[0]
}

export function alertsInCase(alert: Alert, alerts: Alert[]): Alert[] {
  if (alert.caseId === null) return [alert]
  const startedCase = ({ id, caseId }: Alert) => Number(id === caseId)
  return alerts
    .filter(({ caseId }) => caseId === alert.caseId)
    .toSorted((a, b) => startedCase(b) - startedCase(a) || a.createdAt.getTime() - b.createdAt.getTime())
}

export function inSameLocation(a: Alert, b: Alert, points: Point[]): boolean {
  const locationOf = ({ pointId }: Alert) => points.find(({ id }) => id === pointId)?.locationId
  return locationOf(a) !== undefined && locationOf(a) === locationOf(b)
}

export function canOpen(alert: Alert, alerts: Alert[], operatorId: string, points: Point[]): boolean {
  const inHands = alertInHands(alerts, operatorId)
  if (!inHands) return alert.status === 'new' || alert.status === 'pending_close'
  return isHandledBy(alert, operatorId) || (alert.status === 'new' && inSameLocation(alert, inHands, points))
}

export function hasOpenAlerts(alerts: Alert[]): boolean {
  return alerts.some(({ status }) => status !== 'ended' && status !== 'dismissed')
}

export function lastOperatorName(events: AlertEvent[]): string | undefined {
  return events.findLast((event) => event.type === 'operator_left')?.userName
}

export function historyOf(events: AlertEvent[]): HistoryItem[] {
  return events.reduce<HistoryItem[]>((history, event) => {
    const last = history.at(-1)
    const joinedAgain = event.type === 'case_joined' && last?.type === 'case_joined' && last.userName === event.userName
    return joinedAgain
      ? [...history.slice(0, -1), { ...event, count: last.count + 1 }]
      : [...history, { ...event, count: 1 }]
  }, [])
}

export function countNew(alerts: Alert[]): number {
  return alerts.filter((alert) => alert.status === 'new').length
}

export function pointStatus(point: Point, alerts: Alert[]): PointStatus {
  const own = alerts.filter((alert) => alert.pointId === point.id)
  if (own.some((alert) => alert.status === 'new')) return 'new'
  if (own.some((alert) => alert.status === 'acknowledged')) return 'acknowledged'
  return point.online ? 'online' : 'offline'
}

function reachedLimit(alert: Alert, now: Date): TimeLimitEvent | null {
  if (alert.status === 'new') {
    const waited = minutesBetween(alert.waitingSince, now)
    if (!alert.unitNotifiedAt && waited >= UNIT_NOTICE_MINUTES) return 'unit_notified'
    if (!alert.orgNotifiedAt && waited >= ORG_NOTICE_MINUTES) return 'org_notified'
  }
  if (alert.status === 'acknowledged' && alert.assignedAt && !alert.helpCalledAt) {
    if (minutesBetween(alert.assignedAt, now) >= RESOLVE_MINUTES) return 'returned_to_unit'
  }
  return null
}

const applyLimit: Record<TimeLimitEvent, (alert: Alert) => Promise<Alert>> = {
  unit_notified: alertsRepository.notifyUnit,
  org_notified: alertsRepository.notifyOrganization,
  returned_to_unit: alertsRepository.returnToUnit,
}

export async function applyTimeLimits(alerts: Alert[], now: Date): Promise<TimeLimitChange[]> {
  const changes = alerts.map(async (alert) => {
    const event = reachedLimit(alert, now)
    return event && { alert: await applyLimit[event](alert), event }
  })
  return (await Promise.all(changes)).filter((change) => change !== null)
}

export function handlingCheck(alert: Alert, now: Date): HandlingCheck | null {
  if (alert.status !== 'acknowledged' || !alert.assignedAt) return null
  const minutesLeft = RESOLVE_MINUTES - minutesBetween(alert.confirmedAt ?? alert.assignedAt, now)
  if (alert.helpCalledAt) return minutesLeft <= 0 ? { type: 'still-handling' } : null
  if (minutesLeft > RETURN_WARNING_MINUTES) return null
  return { type: 'returning', minutesLeft: Math.max(1, Math.ceil(minutesLeft)) }
}

export function canRequestSnapshot(snapshots: Snapshot[]): boolean {
  return snapshots.filter(({ requested }) => requested).length < EXTRA_SNAPSHOTS_MAX
}

export function requestSnapshot(alert: Alert): Promise<Snapshot | null> {
  const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), SNAPSHOT_TIMEOUT_MS))
  return Promise.race([alertsRepository.requestSnapshot(alert), timeout])
}

export function currentTime(): Date {
  return alertsRepository.currentTime()
}

export async function loadAlerts({ scene, pace }: SampleOptions = { scene: null, pace: 1 }): Promise<AlertsData> {
  if (scene) return alertsRepository.loadScene(scene, pace)
  return { alerts: await alertsRepository.loadAlerts(), details: {}, simulated: false }
}

export function loadDetails(alertId: string): Promise<AlertDetails> {
  return alertsRepository.loadDetails(alertId)
}

export function watchAlerts(onAlerts: (alerts: Alert[]) => Promise<void>): () => void {
  let watching = true
  let refreshing = false
  let changedMeanwhile = false

  const refresh = async () => {
    changedMeanwhile = true
    if (refreshing) return
    refreshing = true
    while (watching && changedMeanwhile) {
      changedMeanwhile = false
      const alerts = await alertsRepository.loadAlerts().catch(() => null)
      if (watching && alerts) await onAlerts(alerts)
    }
    refreshing = false
  }

  const stopListening = alertsRepository.onAlertsChange(() => void refresh())
  const timer = setInterval(() => void refresh(), REFRESH_MS)
  return () => {
    watching = false
    stopListening()
    clearInterval(timer)
  }
}

export function mergeReceived(shown: Alert[], previous: Alert[], received: Alert[]): Alert[] {
  return received.map((alert) => {
    const before = previous.find(({ id }) => id === alert.id)
    const unchanged = JSON.stringify(before) === JSON.stringify(alert)
    return (unchanged && shown.find(({ id }) => id === alert.id)) || alert
  })
}

export function recordEvents(alertId: string, events: NewAlertEvent[], userName?: string): Promise<AlertEvent[]> {
  return alertsRepository.recordEvents(alertId, events, userName)
}

export function takeAlert(alert: Alert, operator: Operator): Promise<TakenAlert> {
  return alertsRepository.takeAlert(alert, operator)
}

export function joinCase(alert: Alert, inHands: Alert): Promise<Alert[]> {
  return alertsRepository.joinCase(alert, inHands)
}

export function splitCase(alert: Alert): Promise<Alert> {
  return alertsRepository.returnToUnit(alert)
}

export function markHelpCalled(alerts: Alert[]): Promise<Alert[]> {
  return alertsRepository.markHelpCalled(alerts)
}

export function confirmHandling(alerts: Alert[]): Promise<Alert[]> {
  return alertsRepository.confirmHandling(alerts)
}

export function finishAlerts(alerts: Alert[], outcome: AlertOutcome): Promise<Alert[]> {
  return alertsRepository.finishAlerts(alerts, outcome)
}
