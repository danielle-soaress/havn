import type { Point } from '../points/points.ts'
import * as alertsRepository from './alerts-repository.ts'
import type { AlertEvent, AlertOutcome, AlertsData, NewAlertEvent, OpenAlert, PointStatus, Snapshot } from './alerts.ts'

const LATE_ALERT_MINUTES = 5
const CLOSE_TIMES_SECONDS = 60

export function isLate(alert: OpenAlert, lateAlertMinutes = LATE_ALERT_MINUTES): boolean {
  return alert.createdAt.getTime() - alert.detectedAt.getTime() > lateAlertMinutes * 60_000
}

export function showsBothTimes(alert: OpenAlert): boolean {
  return Math.abs(alert.createdAt.getTime() - alert.detectedAt.getTime()) >= CLOSE_TIMES_SECONDS * 1000
}

export function secondsFromSignal(snapshot: Snapshot, alert: OpenAlert): number {
  return Math.round((snapshot.capturedAt.getTime() - alert.detectedAt.getTime()) / 1000)
}

export function signalSnapshot(snapshots: Snapshot[], alert: OpenAlert): Snapshot | undefined {
  return snapshots.toSorted(
    (a, b) => Math.abs(secondsFromSignal(a, alert)) - Math.abs(secondsFromSignal(b, alert)),
  )[0]
}

export function sortOpenAlerts(alerts: OpenAlert[]): OpenAlert[] {
  return alerts.toSorted((a, b) => {
    if (a.status !== b.status) return a.status === 'new' ? -1 : 1
    return b.createdAt.getTime() - a.createdAt.getTime()
  })
}

export function countNew(alerts: OpenAlert[]): number {
  return alerts.filter((alert) => alert.status === 'new').length
}

export function pointStatus(point: Point, alerts: OpenAlert[]): PointStatus {
  const own = alerts.filter((alert) => alert.pointId === point.id)
  if (own.some((alert) => alert.status === 'new')) return 'new'
  if (own.length > 0) return 'acknowledged'
  return point.online ? 'online' : 'offline'
}

export function loadAlerts(): Promise<AlertsData> {
  return alertsRepository.loadAlerts()
}

export function recordEvents(alertId: string, events: NewAlertEvent[], userName: string): Promise<AlertEvent[]> {
  return alertsRepository.recordEvents(alertId, events, userName)
}

export function finishAlert(alertId: string, outcome: AlertOutcome): Promise<void> {
  return alertsRepository.finishAlert(alertId, outcome)
}
