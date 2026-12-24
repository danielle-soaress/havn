import type { AlertDetails, OpenAlert } from '@/domain/alerts/alerts.ts'
import type { Location, Point, Unit } from '@/domain/points/points.ts'

const at = (time: string) => new Date(`2026-12-24T${time}`)

export const now = at('15:55')

export const units: Unit[] = [
  { id: 'north-garage', name: 'Garagem Norte', parentId: null },
  { id: 'line-0110', name: 'Linha 0.110', parentId: 'north-garage' },
  { id: 'line-0204', name: 'Linha 0.204', parentId: 'north-garage' },
  { id: 'terminals', name: 'Terminais', parentId: null },
]

export const locations: Location[] = [
  { id: 'bus-2041', name: 'Ônibus 2041', unitId: 'line-0110' },
  { id: 'bus-2056', name: 'Ônibus 2056', unitId: 'line-0110' },
  { id: 'bus-2078', name: 'Ônibus 2078', unitId: 'line-0110' },
  { id: 'bus-3012', name: 'Ônibus 3012', unitId: 'line-0204' },
  { id: 'central-terminal', name: 'Terminal Central', unitId: 'terminals', address: 'Av. Central, 1200 · Centro' },
  { id: 'remote-test', name: 'Teste remoto', unitId: null },
]

const buses = ['bus-2041', 'bus-2056', 'bus-2078', 'bus-3012']

export const points: Point[] = [
  ...buses.flatMap((locationId) => [
    { id: `${locationId}-front`, name: 'Câmera dianteira', locationId, online: true, lastSeenAt: now },
    { id: `${locationId}-rear`, name: 'Câmera traseira', locationId, online: true, lastSeenAt: now },
  ]),
  { id: 'platform-1', name: 'Câmera da plataforma 1', locationId: 'central-terminal', online: false, lastSeenAt: at('12:40') },
  { id: 'platform-2', name: 'Câmera da plataforma 2', locationId: 'central-terminal', online: true, lastSeenAt: now },
  { id: 'platform-3', name: 'Câmera da plataforma 3', locationId: 'central-terminal', online: true, lastSeenAt: now },
  { id: 'marina-laptop', name: 'Notebook da Marina', locationId: 'remote-test', online: true, lastSeenAt: now },
]

export const arrivingAlert: OpenAlert = {
  id: 'alert-1',
  pointId: 'platform-3',
  status: 'new',
  detectedAt: at('15:52:08'),
  createdAt: at('15:52:11'),
}

export const openAlerts: OpenAlert[] = [
  { id: 'alert-2', pointId: 'bus-2041-rear', status: 'new', detectedAt: at('15:20:14'), createdAt: at('15:31:02') },
  { id: 'alert-3', pointId: 'bus-2041-front', status: 'acknowledged', detectedAt: at('15:37:12'), createdAt: at('15:40:05') },
]

export const closedCount = 14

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

export const alertDetails: Record<string, AlertDetails> = Object.fromEntries(
  [arrivingAlert, ...openAlerts].map((alert) => [
    alert.id,
    sampleDetails(alert, alert.pointId.startsWith('bus-') ? busPosition : null),
  ]),
)
alertDetails['alert-3'].events.push(
  { type: 'acknowledged', at: at('15:41:20'), userName: 'Marina' },
  { type: 'snapshots_viewed', at: at('15:41:20'), userName: 'Marina' },
)
