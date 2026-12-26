import type { Point } from '../points/points.ts'
import * as alertsRepository from './alerts-repository.ts'
import type {
  Alert,
  AlertEvent,
  AlertOutcome,
  AlertsData,
  NewAlertEvent,
  Operator,
  PointStatus,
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
  return alerts.find((alert) => isHandledBy(alert, operatorId))
}

export function canOpen(alert: Alert, alerts: Alert[], operatorId: string): boolean {
  if (alertInHands(alerts, operatorId)) return isHandledBy(alert, operatorId)
  return alert.status === 'new' || alert.status === 'pending_close'
}

export function hasOpenAlerts(alerts: Alert[]): boolean {
  return alerts.some(({ status }) => status !== 'ended' && status !== 'dismissed')
}

export function lastOperatorName(events: AlertEvent[]): string | undefined {
  return events.findLast((event) => event.type === 'operator_left')?.userName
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

export function loadAlerts(): Promise<AlertsData> {
  return alertsRepository.loadAlerts()
}

export function recordEvents(alertId: string, events: NewAlertEvent[], userName: string): Promise<AlertEvent[]> {
  return alertsRepository.recordEvents(alertId, events, userName)
}

export function takeAlert(alert: Alert, operator: Operator): Promise<Alert> {
  return alertsRepository.takeAlert(alert, operator)
}

export function finishAlert(alert: Alert, outcome: AlertOutcome): Promise<Alert> {
  return alertsRepository.finishAlert(alert, outcome)
}
