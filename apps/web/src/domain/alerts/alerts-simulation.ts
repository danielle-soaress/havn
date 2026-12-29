import { answerFromCamera, mockNow, mockScenes, takenByOthers } from './alerts-mock.ts'
import type {
  Alert,
  AlertDetails,
  AlertEvent,
  AlertsSource,
  Operator,
  SampleOptions,
  SampleScene,
  TimeLimitEvent,
} from './alerts.ts'

const ARRIVAL_DELAY_MS = 1500
const LIMITS_CHECK_MS = 1000
const UNIT_NOTICE_MINUTES = 3
const ORG_NOTICE_MINUTES = 5
const RESOLVE_MINUTES = 10

export interface Simulation extends AlertsSource {
  start: (operator: Operator) => void
}

const minutesBetween = (start: Date, end: Date) => (end.getTime() - start.getTime()) / 60_000

export function reachedLimit(alert: Alert, now: Date): TimeLimitEvent | null {
  if (alert.status === 'new') {
    const waited = minutesBetween(alert.waitingSince, now)
    if (!alert.unitNotifiedAt && waited >= UNIT_NOTICE_MINUTES) return 'unit_notified'
    if (!alert.orgNotifiedAt && waited >= ORG_NOTICE_MINUTES) return 'org_notified'
  }
  if (alert.status === 'acknowledged' && alert.assignedAt && !alert.helpCalledAt) {
    if (minutesBetween(alert.assignedAt, now) >= RESOLVE_MINUTES) return 'returned_to_unit'
  }
  return null
}

export function createSimulation(scene: SampleScene, pace: SampleOptions['pace']): Simulation {
  const { arriving } = mockScenes[scene]
  const startedAt = Date.now()
  const listeners = new Set<() => void>()
  let alerts = mockScenes[scene].alerts
  let details = mockScenes[scene].details
  let operator: Operator | null = null

  const currentTime = () => new Date(mockNow.getTime() + (Date.now() - startedAt) * pace)
  const notify = () => listeners.forEach((listener) => listener())
  const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => void listeners.delete(listener)
  }

  const find = (id: string) => alerts.find((alert) => alert.id === id)!
  const inHands = () => alerts.filter(({ status, assignedTo }) => status === 'acknowledged' && assignedTo === operator?.id)
  const firstInHands = () => inHands().find(({ id, caseId }) => id === caseId) ?? inHands()[0]

  const update = (changed: Alert[]): Alert[] => {
    alerts = alerts.map((alert) => changed.find(({ id }) => id === alert.id) ?? alert)
    notify()
    return changed
  }
  const updateDetails = (id: string, change: (current: AlertDetails) => Partial<AlertDetails>) => {
    details = { ...details, [id]: { ...details[id], ...change(details[id]) } }
    notify()
  }
  const record = (id: string, event: Omit<AlertEvent, 'at'>) =>
    updateDetails(id, ({ events }) => ({ events: [...events, { ...event, at: currentTime() }] }))
  const recordOwn = (id: string, event: Omit<AlertEvent, 'at' | 'userName'>) =>
    record(id, { ...event, userName: operator?.name })

  const returned = (alert: Alert): Alert => ({
    ...alert,
    status: 'new',
    caseId: null,
    assignedTo: null,
    assignedAt: null,
    helpCalledAt: null,
    confirmedAt: null,
    waitingSince: currentTime(),
    unitNotifiedAt: null,
    orgNotifiedAt: null,
  })

  const applyLimit = (alert: Alert) => {
    const event = reachedLimit(alert, currentTime())
    if (!event) return
    const changed: Record<TimeLimitEvent, Alert> = {
      unit_notified: { ...alert, unitNotifiedAt: currentTime() },
      org_notified: { ...alert, orgNotifiedAt: currentTime() },
      returned_to_unit: returned(alert),
    }
    record(alert.id, { type: event })
    update([changed[event]])
  }

  return {
    start(signedIn) {
      if (operator) return
      operator = signedIn
      setInterval(() => alerts.forEach(applyLimit), LIMITS_CHECK_MS)
      setTimeout(() => {
        if (arriving) alerts = [arriving, ...alerts]
        notify()
      }, ARRIVAL_DELAY_MS)
    },
    currentTime,
    syncClock: async () => {},
    loadAlerts: async () => alerts,
    subscribeToAlerts: subscribe,
    loadDetails: async (id) => details[id],
    subscribeToDetails: (_id, listener) => {
      listener()
      return subscribe(listener)
    },
    operatorName: async (id) => Object.values(takenByOthers).find((other) => other.id === id)?.name ?? null,
    takeAlert: async (id) => {
      const other = takenByOthers[id]
      const alert = find(id)
      const [taken] = update([
        { ...alert, status: 'acknowledged', assignedTo: (other ?? operator)?.id ?? null, assignedAt: currentTime() },
      ])
      if (!other) {
        recordOwn(id, { type: 'acknowledged' })
        if (alert.status === 'new') recordOwn(id, { type: 'snapshots_viewed' })
      }
      return taken
    },
    recordSnapshotsViewed: async (id) => recordOwn(id, { type: 'snapshots_viewed' }),
    markAsSameCase: async (id) => {
      const first = firstInHands()
      const { assignedTo, assignedAt, helpCalledAt, confirmedAt } = first
      const caseId = first.caseId ?? first.id
      recordOwn(first.id, { type: 'case_joined' })
      recordOwn(id, { type: 'acknowledged' })
      return update([
        ...inHands().map((alert) => ({ ...alert, caseId })),
        { ...find(id), status: 'acknowledged', assignedTo, assignedAt, helpCalledAt, confirmedAt, caseId },
      ])
    },
    markAsAnotherCase: async (id) => {
      const [next] = inHands().filter((alert) => alert.id !== id)
      recordOwn(next.id, { type: 'case_split' })
      recordOwn(id, { type: 'case_split' })
      return update([returned(find(id))])
    },
    recordEmergencyCall: async (_id, calledNumber) => {
      for (const { id } of inHands()) recordOwn(id, { type: 'police_called', calledNumber })
      const now = currentTime()
      return update(inHands().map((alert) => ({ ...alert, helpCalledAt: alert.helpCalledAt ?? now, confirmedAt: now })))
    },
    keepHandlingCase: async () => update(inHands().map((alert) => ({ ...alert, confirmedAt: currentTime() }))),
    finishCase: async (_id, outcome) => update(inHands().map((alert) => ({ ...alert, status: outcome }))),
    leaveCaseOpen: async () => {
      for (const { id } of inHands()) recordOwn(id, { type: 'operator_left' })
      return update(
        inHands().map((alert) =>
          alert.helpCalledAt
            ? { ...alert, status: 'pending_close', assignedTo: null, assignedAt: null, confirmedAt: null }
            : returned(alert),
        ),
      )
    },
    requestSnapshot: async (id) => {
      const requestId = crypto.randomUUID()
      recordOwn(id, { type: 'snapshot_requested', requestId })
      void answerFromCamera(find(id)).then((url) =>
        updateDetails(id, ({ snapshots }) => ({
          snapshots: [...snapshots, { id: requestId, url, capturedAt: currentTime(), handBox: null, requestId }],
        })),
      )
    },
  }
}
