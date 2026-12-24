import type { Point } from '../points/points.ts'

export type OpenAlertStatus = 'new' | 'acknowledged'
export type AlertOutcome = 'ended' | 'dismissed'
export type PointStatus = OpenAlertStatus | 'online' | 'offline'

export interface OpenAlert {
  id: string
  pointId: string
  status: OpenAlertStatus
  detectedAt: Date
  createdAt: Date
}

export interface HandBox {
  x: number
  y: number
  width: number
  height: number
}

export interface Snapshot {
  id: string
  url: string
  capturedAt: Date
  handBox: HandBox | null
}

export type AlertEventType =
  | 'signal_confirmed'
  | 'signal_repeated'
  | 'acknowledged'
  | 'snapshots_viewed'
  | 'police_called'

export interface AlertEvent {
  type: AlertEventType
  at: Date
  userName?: string
  calledNumber?: string
}

export interface GpsPosition {
  latitude: number
  longitude: number
  accuracyMeters: number
}

export interface AlertDetails {
  snapshots: Snapshot[]
  events: AlertEvent[]
  gps: GpsPosition | null
}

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
