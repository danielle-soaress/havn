import type { Point } from '../points/points.ts'

export type OpenAlertStatus = 'new' | 'acknowledged'
export type PointStatus = OpenAlertStatus | 'online' | 'offline'

export interface OpenAlert {
  id: string
  pointId: string
  status: OpenAlertStatus
  detectedAt: Date
  createdAt: Date
}

const LATE_ALERT_MINUTES = 5

export function isLate(alert: OpenAlert, lateAlertMinutes = LATE_ALERT_MINUTES): boolean {
  return alert.createdAt.getTime() - alert.detectedAt.getTime() > lateAlertMinutes * 60_000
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
