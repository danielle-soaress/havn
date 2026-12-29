export type AlertOutcome = 'ended' | 'dismissed'
export type AlertStatus = 'new' | 'acknowledged' | 'pending_close' | AlertOutcome
export type PointStatus = 'new' | 'acknowledged' | 'online' | 'offline'

export interface Operator {
  id: string
  name: string
}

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

export type TimeLimitEvent = 'unit_notified' | 'org_notified' | 'returned_to_unit'

export interface TimeLimitChange {
  alert: Alert
  event: TimeLimitEvent
}

export interface TakenAlert {
  alert: Alert
  takenBy: string | null
}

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
  requested: boolean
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
  | TimeLimitEvent

export interface AlertEvent {
  type: AlertEventType
  at: Date
  userName?: string
  calledNumber?: string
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

export type NewAlertEvent = Pick<AlertEvent, 'type' | 'calledNumber'>

export interface AlertsData {
  alerts: Alert[]
  details: Record<string, AlertDetails>
  simulated: boolean
  arriving?: Alert
}

export type SampleScene = 'alone' | 'during-another' | 'many' | 'taken-first' | 'other-unit'

export interface SampleOptions {
  scene: SampleScene | null
  pace: number
}
