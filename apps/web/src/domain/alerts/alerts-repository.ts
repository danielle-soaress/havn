import { answerFromCamera, mockAlerts, mockNow, mockScenes, takenByOthers } from './alerts-mock.ts'
import type {
  Alert,
  AlertEvent,
  AlertOutcome,
  AlertsData,
  NewAlertEvent,
  Operator,
  SampleOptions,
  Snapshot,
  TakenAlert,
} from './alerts.ts'

const startedAt = Date.now()
let pace = 1

export function serverTime(): Date {
  return new Date(mockNow.getTime() + (Date.now() - startedAt) * pace)
}

export async function loadAlerts(sample: SampleOptions): Promise<AlertsData> {
  pace = sample.pace
  return sample.scene ? mockScenes[sample.scene] : mockAlerts
}

export async function recordEvents(
  _alertId: string,
  events: NewAlertEvent[],
  userName?: string,
): Promise<AlertEvent[]> {
  return events.map((event) => ({ ...event, at: serverTime(), userName }))
}

export async function takeAlert(alert: Alert, operator: Operator): Promise<TakenAlert> {
  const other = takenByOthers[alert.id]
  return {
    alert: { ...alert, status: 'acknowledged', assignedTo: (other ?? operator).id, assignedAt: serverTime() },
    takenBy: other?.name ?? null,
  }
}

export async function joinCase(alert: Alert, inHands: Alert): Promise<Alert[]> {
  const { assignedTo, assignedAt, helpCalledAt, confirmedAt } = inHands
  const caseId = inHands.caseId ?? inHands.id
  return [
    { ...inHands, caseId },
    { ...alert, status: 'acknowledged', assignedTo, assignedAt, helpCalledAt, confirmedAt, caseId },
  ]
}

export async function returnToUnit(alert: Alert): Promise<Alert> {
  return {
    ...alert,
    status: 'new',
    caseId: null,
    assignedTo: null,
    assignedAt: null,
    helpCalledAt: null,
    confirmedAt: null,
    waitingSince: serverTime(),
    unitNotifiedAt: null,
    orgNotifiedAt: null,
  }
}

export async function notifyUnit(alert: Alert): Promise<Alert> {
  return { ...alert, unitNotifiedAt: serverTime() }
}

export async function notifyOrganization(alert: Alert): Promise<Alert> {
  return { ...alert, orgNotifiedAt: serverTime() }
}

export async function markHelpCalled(alerts: Alert[]): Promise<Alert[]> {
  return alerts.map((alert) => ({ ...alert, helpCalledAt: serverTime() }))
}

export async function confirmHandling(alerts: Alert[]): Promise<Alert[]> {
  return alerts.map((alert) => ({ ...alert, confirmedAt: serverTime() }))
}

export async function requestSnapshot(alert: Alert): Promise<Snapshot> {
  const url = await answerFromCamera(alert)
  const capturedAt = serverTime()
  return { id: `${alert.id}-${capturedAt.getTime()}`, url, capturedAt, handBox: null, requested: true }
}

export async function finishAlerts(alerts: Alert[], outcome: AlertOutcome): Promise<Alert[]> {
  return alerts.map((alert) => ({ ...alert, status: outcome }))
}
