import { mockAlerts, mockNow } from './alerts-mock.ts'
import type { AlertEvent, AlertOutcome, AlertsData, NewAlertEvent } from './alerts.ts'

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

export async function finishAlert(_alertId: string, _outcome: AlertOutcome): Promise<void> {}
