import type { PointConnection } from '../points/points.ts'

export type AlertOutcome = 'ended' | 'dismissed'
export type AlertStatus = 'new' | 'acknowledged' | 'pending_close' | AlertOutcome
export type PointStatus = 'new' | 'acknowledged' | PointConnection
export type Interruption = Exclude<PointConnection, 'online'>

export interface Alert {
  id: string
  pointId: string
  status: AlertStatus
  assignedTo: string | null
  caseId: string | null
  detectedAt: Date
  createdAt: Date
  waitingSince: Date
  unitNotifiedAt: Date | null
  orgNotifiedAt: Date | null
  assignedAt: Date | null
  helpCalledAt: Date | null
  confirmedAt: Date | null
  fromOtherUnit: boolean
}

export type ActionResult =
  | { status: 'done'; alerts: Alert[] }
  | { status: 'taken'; alert: Alert; by: string | null }
  | { status: 'changed' }
  | { status: 'refused' }
  | { status: 'unavailable' }

export type HandlingCheck = { type: 'returning'; minutesLeft: number } | { type: 'still-handling' }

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
  requestId: string | null
}

export type SnapshotRequest = 'waiting' | 'failed'

export type AlertEventType =
  | 'signal_confirmed'
  | 'signal_repeated'
  | 'acknowledged'
  | 'snapshots_viewed'
  | 'police_called'
  | 'operator_left'
  | 'case_joined'
  | 'case_split'
  | 'snapshot_requested'
  | 'unit_notified'
  | 'org_notified'
  | 'returned_to_unit'

export interface AlertEvent {
  type: AlertEventType
  at: Date
  userName?: string
  calledNumber?: string
  requestId?: string
}

export interface HistoryItem extends AlertEvent {
  count: number
}

export interface GpsPosition {
  latitude: number
  longitude: number
  accuracyMeters: number
}

export interface PreviousAlert {
  id: string
  at: Date
  outcome: AlertOutcome
}

export interface AlertDetails {
  snapshots: Snapshot[]
  events: AlertEvent[]
  gps: GpsPosition | null
  previous: PreviousAlert[]
}
