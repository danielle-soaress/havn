import { isLate, waitingAlerts } from '@/domain/alerts/alerts-service.ts'
import type { Alert, TimeLimitChange } from '@/domain/alerts/alerts.ts'

export interface EmergencyNotice {
  type: 'new' | 'unanswered' | 'other-unit'
  alert: Alert
}

export type Notice = EmergencyNotice | { type: 'taken'; alert: Alert; by: string } | { type: 'returned' }

export function arrivalNotice(alert: Alert): Notice | null {
  if (alert.fromOtherUnit) return { type: 'other-unit', alert }
  if (alert.unitNotifiedAt) return { type: 'unanswered', alert }
  return isLate(alert) ? null : { type: 'new', alert }
}

export function limitNotice(changes: TimeLimitChange[], inHands?: Alert): Notice | null {
  const returned = changes.filter(({ event }) => event === 'returned_to_unit').map(({ alert }) => alert)
  if (returned.some(({ id }) => id === inHands?.id)) return { type: 'returned' }
  if (returned.length > 0) return { type: 'new', alert: returned[0] }
  const unanswered = changes.find(({ alert, event }) => event === 'unit_notified' && !alert.fromOtherUnit)
  return unanswered ? { type: 'unanswered', alert: unanswered.alert } : null
}

function changeNotice(alert: Alert, before: Alert | undefined, operatorId: string): Notice | null {
  if (alert.status !== 'new') return null
  if (!before) return arrivalNotice(alert)
  if (before.status === 'acknowledged' && before.assignedTo === operatorId) return { type: 'returned' }
  if (before.status !== 'new' || before.waitingSince.getTime() !== alert.waitingSince.getTime()) {
    return { type: 'new', alert }
  }
  return !before.unitNotifiedAt && alert.unitNotifiedAt && !alert.fromOtherUnit ? { type: 'unanswered', alert } : null
}

export function receivedNotice(previous: Alert[], received: Alert[], operatorId: string): Notice | null {
  const notices = received
    .map((alert) => changeNotice(alert, previous.find(({ id }) => id === alert.id), operatorId))
    .filter((notice) => notice !== null)
  return notices.find(({ type }) => type === 'returned') ?? notices[0] ?? null
}

export function keepNotice(notice: Notice | null, alerts: Alert[], alreadyThere: Alert[]): Notice | null {
  if (!notice || notice.type === 'taken' || notice.type === 'returned') return notice
  if (alerts.some(({ id, status }) => id === notice.alert.id && status === 'new')) return notice
  const next = waitingAlerts(alerts).find(({ id }) => !alreadyThere.some((alert) => alert.id === id))
  return next ? arrivalNotice(next) : null
}
