import type { Alert, AlertDetails, AlertEvent, AlertOutcome, AlertsData, HandBox, PreviousAlert, SampleScene } from './alerts.ts'

const at = (time: string) => new Date(`2026-12-24T${time}`)

export const mockNow = at('15:55')

const PAULA = 'paula'
const MARINA = 'a0000000-0000-4000-8000-000000000001'

const samplePoints = [
  'bus-2041-front',
  'bus-2041-rear',
  'bus-2056-front',
  'bus-2056-rear',
  'bus-2078-front',
  'bus-2078-rear',
  'bus-3012-front',
  'bus-3012-rear',
  'platform-1',
  'platform-2',
  'platform-3',
  'marina-laptop',
] as const

type SamplePoint = (typeof samplePoints)[number]

const idOf = (point: SamplePoint) =>
  `e0000000-0000-4000-8000-${String(samplePoints.indexOf(point) + 1).padStart(12, '0')}`
const samplePointOf = (pointId: string) => samplePoints.find((point) => idOf(point) === pointId) ?? ''

function reached(since: Date, minutes: number): Date | null {
  const moment = new Date(since.getTime() + minutes * 60_000)
  return moment <= mockNow ? moment : null
}

const sample = (
  id: string,
  point: SamplePoint,
  status: Alert['status'],
  assignedTo: string | null,
  detected: string,
  created: string,
  assigned?: string,
): Alert => ({
  id,
  pointId: idOf(point),
  status,
  assignedTo,
  caseId: null,
  detectedAt: at(detected),
  createdAt: at(created),
  waitingSince: at(created),
  unitNotifiedAt: status === 'new' ? reached(at(created), 3) : null,
  orgNotifiedAt: status === 'new' ? reached(at(created), 5) : null,
  assignedAt: assigned ? at(assigned) : null,
  helpCalledAt: null,
  confirmedAt: null,
  fromOtherUnit: false,
})

const recent = sample('alert-1', 'platform-3', 'new', null, '15:52:08', '15:52:11')
const handled = sample('alert-2', 'bus-2041-front', 'acknowledged', MARINA, '15:37:12', '15:40:05', '15:53:31')
const open: Alert[] = [
  sample('alert-3', 'bus-2041-rear', 'new', null, '15:20:14', '15:31:02'),
  sample('alert-4', 'platform-2', 'pending_close', null, '15:08:02', '15:08:05'),
]
const closed: Alert[] = [
  sample('alert-5', 'bus-2056-rear', 'ended', PAULA, '14:47:21', '14:47:24'),
  sample('alert-6', 'bus-3012-front', 'dismissed', PAULA, '13:20:40', '13:20:43'),
  sample('alert-7', 'platform-3', 'ended', PAULA, '11:36:09', '11:36:12'),
  sample('alert-8', 'bus-2078-rear', 'dismissed', PAULA, '10:12:33', '10:12:36'),
]
const many: Alert[] = [
  sample('alert-20', 'platform-1', 'acknowledged', MARINA, '15:50:58', '15:51:01', '15:53:24'),
  sample('alert-21', 'platform-2', 'new', null, '15:52:02', '15:52:05'),
  sample('alert-22', 'platform-3', 'new', null, '15:52:40', '15:52:43'),
  sample('alert-23', 'bus-2056-front', 'new', null, '15:50:10', '15:50:13'),
  sample('alert-24', 'bus-2056-rear', 'new', null, '15:51:20', '15:51:23'),
  sample('alert-25', 'bus-3012-front', 'new', null, '15:52:12', '15:52:15'),
  sample('alert-26', 'bus-2078-rear', 'new', null, '15:53:05', '15:53:08'),
  sample('alert-27', 'bus-2041-front', 'new', null, '15:53:50', '15:53:53'),
]
const fromOtherUnit: Alert = {
  ...sample('alert-10', 'platform-3', 'new', null, '15:49:55', '15:49:58'),
  fromOtherUnit: true,
}
const takenFirst = sample('alert-11', 'platform-3', 'new', null, '15:54:57', '15:55:00')
const arrivingAt = (point: SamplePoint) => sample('alert-9', point, 'new', null, '15:54:57', '15:55:00')

const photo = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=1200&h=900`

const handAt = (x: number, y: number): HandBox => ({ x, y, width: 0.11, height: 0.146 })

const views = {
  busFront: { url: photo(11775117), handBox: handAt(0.695, 0.636) },
  busRear: { url: photo(21294003), handBox: handAt(0.72, 0.56) },
  platform: { url: photo(37546784), handBox: handAt(0.55, 0.47) },
}

function viewOf(pointId: string) {
  const point = samplePointOf(pointId)
  if (point.startsWith('platform-')) return views.platform
  return point.endsWith('-rear') ? views.busRear : views.busFront
}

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

const laterEvents: Record<string, AlertEvent[]> = {
  'alert-2': [
    { type: 'acknowledged', at: at('15:53:31'), userName: 'Marina' },
    { type: 'snapshots_viewed', at: at('15:53:33'), userName: 'Marina' },
  ],
  'alert-4': [
    { type: 'acknowledged', at: at('15:08:20'), userName: 'Paula' },
    { type: 'police_called', at: at('15:09:14'), userName: 'Paula', calledNumber: '190' },
    { type: 'operator_left', at: at('15:26:40'), userName: 'Paula' },
  ],
  'alert-20': [
    { type: 'acknowledged', at: at('15:53:24'), userName: 'Marina' },
    { type: 'snapshots_viewed', at: at('15:53:26'), userName: 'Marina' },
  ],
}

function sampleDetails(alert: Alert): AlertDetails {
  const { url, handBox } = viewOf(alert.pointId)
  return {
    snapshots: [-4, -2, 0, 2, 4].map((seconds) => ({
      id: `${alert.id}-${seconds}`,
      url,
      capturedAt: new Date(alert.detectedAt.getTime() + seconds * 1000),
      handBox: seconds === 0 ? handBox : null,
      requested: false,
    })),
    events: [{ type: 'signal_confirmed', at: alert.detectedAt }, ...(laterEvents[alert.id] ?? [])],
    gps: samplePointOf(alert.pointId).startsWith('bus-') ? busPosition : null,
    previous,
  }
}

const scene = (alerts: Alert[], arriving?: Alert): AlertsData => ({
  alerts,
  arriving,
  details: Object.fromEntries([...alerts, ...(arriving ? [arriving] : [])].map((alert) => [alert.id, sampleDetails(alert)])),
})

export const mockAlerts: AlertsData = scene([recent, handled, ...open, ...closed])

export const mockScenes: Record<SampleScene, AlertsData> = {
  alone: scene([{ ...handled, assignedTo: PAULA }, ...open, ...closed], arrivingAt('platform-3')),
  'during-another': scene([handled, ...open, ...closed], arrivingAt('platform-3')),
  many: scene([...many, ...closed], arrivingAt('marina-laptop')),
  'taken-first': scene([{ ...handled, assignedTo: PAULA }, ...open, ...closed], takenFirst),
  'other-unit': scene([{ ...handled, assignedTo: PAULA }, ...open, ...closed], fromOtherUnit),
}

const ANSWER_DELAY_MS = 4000
const silentPoints = ['platform-1']

export function answerFromCamera({ pointId }: Alert): Promise<string> {
  return new Promise((resolve) => {
    if (!silentPoints.includes(samplePointOf(pointId))) setTimeout(() => resolve(viewOf(pointId).url), ANSWER_DELAY_MS)
  })
}

export const takenByOthers: Record<string, { id: string; name: string }> = {
  [takenFirst.id]: { id: PAULA, name: 'Paula' },
}
