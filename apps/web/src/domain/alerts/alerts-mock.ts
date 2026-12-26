import type { AlertDetails, AlertsData, OpenAlert } from './alerts.ts'

const at = (time: string) => new Date(`2026-12-24T${time}`)

export const mockNow = at('15:55')

const open: OpenAlert[] = [
  { id: 'alert-1', pointId: 'platform-3', status: 'new', detectedAt: at('15:52:08'), createdAt: at('15:52:11') },
  { id: 'alert-2', pointId: 'bus-2041-rear', status: 'new', detectedAt: at('15:20:14'), createdAt: at('15:31:02') },
  { id: 'alert-3', pointId: 'bus-2041-front', status: 'acknowledged', detectedAt: at('15:37:12'), createdAt: at('15:40:05') },
]

const sampleImage =
  'https://images.pexels.com/photos/11775117/pexels-photo-11775117.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1200&h=900'

function sampleDetails(alert: OpenAlert, gps: AlertDetails['gps']): AlertDetails {
  return {
    snapshots: [-4, -2, 0, 2, 4].map((seconds) => ({
      id: `${alert.id}-${seconds}`,
      url: sampleImage,
      capturedAt: new Date(alert.detectedAt.getTime() + seconds * 1000),
      handBox: seconds === 0 ? { x: 0.695, y: 0.636, width: 0.11, height: 0.146 } : null,
    })),
    events: [{ type: 'signal_confirmed', at: alert.detectedAt }],
    gps,
  }
}

const busPosition = { latitude: -23.55052, longitude: -46.63331, accuracyMeters: 12 }

const details: Record<string, AlertDetails> = Object.fromEntries(
  open.map((alert) => [
    alert.id,
    sampleDetails(alert, alert.pointId.startsWith('bus-') ? busPosition : null),
  ]),
)
details['alert-3'].events.push(
  { type: 'acknowledged', at: at('15:41:20'), userName: 'Marina' },
  { type: 'snapshots_viewed', at: at('15:41:20'), userName: 'Marina' },
)

export const mockAlerts: AlertsData = { open, closedCount: 14, details }
