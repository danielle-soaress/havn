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

export type NewAlertEvent = Pick<AlertEvent, 'type' | 'calledNumber'>

export interface AlertsData {
  open: OpenAlert[]
  closedCount: number
  details: Record<string, AlertDetails>
}
