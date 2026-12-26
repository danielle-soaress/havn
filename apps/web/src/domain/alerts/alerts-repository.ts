import { mockAlerts, mockNow, mockScenes } from './alerts-mock.ts'
import type { Alert, AlertEvent, AlertOutcome, AlertsData, NewAlertEvent, Operator, SampleScene } from './alerts.ts'

const startedAt = Date.now()

export function serverTime(): Date {
  return new Date(mockNow.getTime() + Date.now() - startedAt)
}

export async function loadAlerts(scene: SampleScene | null): Promise<AlertsData> {
  return scene ? mockScenes[scene] : mockAlerts
}

export async function recordEvents(
  _alertId: string,
  events: NewAlertEvent[],
  userName: string,
): Promise<AlertEvent[]> {
  return events.map((event) => ({ ...event, at: serverTime(), userName }))
}

export async function takeAlert(alert: Alert, operator: Operator): Promise<Alert> {
  return { ...alert, status: 'acknowledged', assignedTo: operator.id }
}

export async function joinCase(alert: Alert, inHands: Alert): Promise<Alert[]> {
  const caseId = inHands.caseId ?? inHands.id
  return [
    { ...inHands, caseId },
    { ...alert, status: 'acknowledged', assignedTo: inHands.assignedTo, caseId },
  ]
}

export async function splitCase(alert: Alert): Promise<Alert> {
  return { ...alert, status: 'new', assignedTo: null, caseId: null }
}

export async function finishAlerts(alerts: Alert[], outcome: AlertOutcome): Promise<Alert[]> {
  return alerts.map((alert) => ({ ...alert, status: outcome }))
}
