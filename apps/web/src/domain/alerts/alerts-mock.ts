import type { Alert, AlertDetails, AlertOutcome, AlertsData, PreviousAlert } from './alerts.ts'

const at = (time: string) => new Date(`2026-12-24T${time}`)

export const mockNow = at('15:55')

const PAULA = 'paula'

const alerts: Alert[] = [
  { id: 'alert-1', pointId: 'platform-3', status: 'new', assignedTo: null, detectedAt: at('15:52:08'), createdAt: at('15:52:11') },
  { id: 'alert-2', pointId: 'bus-2041-front', status: 'acknowledged', assignedTo: PAULA, detectedAt: at('15:37:12'), createdAt: at('15:40:05') },
  { id: 'alert-3', pointId: 'bus-2041-rear', status: 'new', assignedTo: null, detectedAt: at('15:20:14'), createdAt: at('15:31:02') },
  { id: 'alert-4', pointId: 'platform-2', status: 'pending_close', assignedTo: null, detectedAt: at('15:08:02'), createdAt: at('15:08:05') },
  { id: 'alert-5', pointId: 'bus-2056-rear', status: 'ended', assignedTo: PAULA, detectedAt: at('14:47:21'), createdAt: at('14:47:24') },
  { id: 'alert-6', pointId: 'bus-3012-front', status: 'dismissed', assignedTo: PAULA, detectedAt: at('13:20:40'), createdAt: at('13:20:43') },
  { id: 'alert-7', pointId: 'platform-3', status: 'ended', assignedTo: PAULA, detectedAt: at('11:36:09'), createdAt: at('11:36:12') },
  { id: 'alert-8', pointId: 'bus-2078-rear', status: 'dismissed', assignedTo: PAULA, detectedAt: at('10:12:33'), createdAt: at('10:12:36') },
]

const sampleImage =
  'https://images.pexels.com/photos/11775117/pexels-photo-11775117.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1200&h=900'

const previousDays: [string, AlertOutcome][] = [
  ['2026-12-21', 'dismissed'],
  ['2026-12-14', 'ended'],
  ['2026-12-02', 'dismissed'],
]

const previous: PreviousAlert[] = previousDays.map(([day, outcome]) => ({
  id: day,
  at: new Date(`${day}T12:00`),
  outcome,
}))

const busPosition = { latitude: -23.55052, longitude: -46.63331, accuracyMeters: 12 }

function sampleDetails(alert: Alert): AlertDetails {
  return {
    snapshots: [-4, -2, 0, 2, 4].map((seconds) => ({
      id: `${alert.id}-${seconds}`,
      url: sampleImage,
      capturedAt: new Date(alert.detectedAt.getTime() + seconds * 1000),
      handBox: seconds === 0 ? { x: 0.695, y: 0.636, width: 0.11, height: 0.146 } : null,
    })),
    events: [{ type: 'signal_confirmed', at: alert.detectedAt }],
    gps: alert.pointId.startsWith('bus-') ? busPosition : null,
    previous,
  }
}

const details: Record<string, AlertDetails> = Object.fromEntries(alerts.map((alert) => [alert.id, sampleDetails(alert)]))
details['alert-4'].events.push(
  { type: 'acknowledged', at: at('15:08:20'), userName: 'Paula' },
  { type: 'police_called', at: at('15:09:14'), userName: 'Paula', calledNumber: '190' },
  { type: 'operator_left', at: at('15:26:40'), userName: 'Paula' },
)

export const mockAlerts: AlertsData = { alerts, details }
