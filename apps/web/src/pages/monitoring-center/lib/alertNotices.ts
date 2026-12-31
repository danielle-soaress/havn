import { isLate, waitingAlerts } from '@/domain/alerts/alerts-service.ts'
import type { Alert } from '@/domain/alerts/alerts.ts'
import type { AlertLimits } from '@/domain/settings/settings.ts'

export interface EmergencyNotice {
  type: 'new' | 'unanswered' | 'other-unit'
  alert: Alert
}

export type Notice = EmergencyNotice | { type: 'taken'; alert: Alert; by: string | null } | { type: 'returned' }

function arrivalNotice(alert: Alert, limits: AlertLimits): Notice | null {
  if (alert.fromOtherUnit) return { type: 'other-unit', alert }
  if (alert.unitNotifiedAt) return { type: 'unanswered', alert }
  return isLate(alert, limits) ? null : { type: 'new', alert }
}

function changeNotice(
  alert: Alert,
  before: Alert | undefined,
  operatorId: string,
  limits: AlertLimits,
): Notice | null {
  if (alert.status !== 'new') return null
  if (!before) return arrivalNotice(alert, limits)
  if (before.status === 'acknowledged' && before.assignedTo === operatorId) return { type: 'returned' }
  if (before.status !== 'new' || before.waitingSince.getTime() !== alert.waitingSince.getTime()) {
    return { type: 'new', alert }
  }
  return !before.unitNotifiedAt && alert.unitNotifiedAt && !alert.fromOtherUnit ? { type: 'unanswered', alert } : null
}

export function receivedNotice(
  previous: Alert[],
  received: Alert[],
  operatorId: string,
  limits: AlertLimits,
): Notice | null {
  const notices = received
    .map((alert) => changeNotice(alert, previous.find(({ id }) => id === alert.id), operatorId, limits))
    .filter((notice) => notice !== null)
  return notices.find(({ type }) => type === 'returned') ?? notices[0] ?? null
}

export function keepNotice(
  notice: Notice | null,
  alerts: Alert[],
  alreadyThere: Alert[],
  limits: AlertLimits,
): Notice | null {
  if (!notice || notice.type === 'taken' || notice.type === 'returned') return notice
  if (alerts.some(({ id, status }) => id === notice.alert.id && status === 'new')) return notice
  const next = waitingAlerts(alerts).find(({ id }) => !alreadyThere.some((alert) => alert.id === id))
  return next ? arrivalNotice(next, limits) : null
}
