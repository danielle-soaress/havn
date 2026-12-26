import { mockAlerts, mockNow } from './alerts-mock.ts'
import type { Alert, AlertEvent, AlertOutcome, AlertsData, NewAlertEvent, Operator } from './alerts.ts'

export async function loadAlerts(): Promise<AlertsData> {
  return mockAlerts
}

export async function recordEvents(
  _alertId: string,
  events: NewAlertEvent[],
  userName: string,
): Promise<AlertEvent[]> {
  return events.map((event) => ({ ...event, at: mockNow, userName }))
}

export async function takeAlert(alert: Alert, operator: Operator): Promise<Alert> {
  return { ...alert, status: 'acknowledged', assignedTo: operator.id }
}

export async function finishAlert(alert: Alert, outcome: AlertOutcome): Promise<Alert> {
  return { ...alert, status: outcome }
}
