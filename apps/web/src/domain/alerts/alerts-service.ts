import type { Point } from '../points/points.ts'
import * as alertsRepository from './alerts-repository.ts'
import type {
  Alert,
  AlertEvent,
  AlertOutcome,
  AlertsData,
  HistoryItem,
  NewAlertEvent,
  Operator,
  PointStatus,
  SampleScene,
  Snapshot,
} from './alerts.ts'

const LATE_ALERT_MINUTES = 5
const CLOSE_TIMES_SECONDS = 60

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

export function currentTime(): Date {
  return alertsRepository.serverTime()
}

export function loadAlerts(scene: SampleScene | null = null): Promise<AlertsData> {
  return alertsRepository.loadAlerts(scene)
}

export function recordEvents(alertId: string, events: NewAlertEvent[], userName: string): Promise<AlertEvent[]> {
  return alertsRepository.recordEvents(alertId, events, userName)
}

export function takeAlert(alert: Alert, operator: Operator): Promise<Alert> {
  return alertsRepository.takeAlert(alert, operator)
}

export function joinCase(alert: Alert, inHands: Alert): Promise<Alert[]> {
  return alertsRepository.joinCase(alert, inHands)
}

export function splitCase(alert: Alert): Promise<Alert> {
  return alertsRepository.splitCase(alert)
}

export function finishAlerts(alerts: Alert[], outcome: AlertOutcome): Promise<Alert[]> {
  return alertsRepository.finishAlerts(alerts, outcome)
}
