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
  | TimeLimitEvent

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

export interface AlertsSource {
  currentTime: () => Date
  syncClock: () => Promise<void>
  loadAlerts: () => Promise<Alert[]>
  subscribeToAlerts: (callback: () => void) => () => void
  loadDetails: (id: string, images: Map<string, string>) => Promise<AlertDetails>
  subscribeToDetails: (id: string, callback: () => void) => () => void
  operatorName: (id: string) => Promise<string | null>
  takeAlert: (id: string) => Promise<Alert>
  recordSnapshotsViewed: (id: string) => Promise<void>
  markAsSameCase: (id: string) => Promise<Alert[]>
  markAsAnotherCase: (id: string) => Promise<Alert[]>
  recordEmergencyCall: (id: string, calledNumber: string) => Promise<Alert[]>
  keepHandlingCase: (id: string) => Promise<Alert[]>
  finishCase: (id: string, outcome: AlertOutcome) => Promise<Alert[]>
  leaveCaseOpen: () => Promise<Alert[]>
  requestSnapshot: (id: string) => Promise<void>
}

export type SampleScene = 'alone' | 'during-another' | 'many' | 'taken-first' | 'other-unit'

export interface SampleOptions {
  scene: SampleScene | null
  pace: number
}
