import type { Point } from '../points/points.ts'
import { rules } from '../rules.ts'
import type { AlertLimits } from '../settings/settings.ts'
import * as alertsRepository from './alerts-repository.ts'
import type {
  ActionResult,
  Alert,
  AlertDetails,
  AlertEvent,
  AlertOutcome,
  HandlingCheck,
  HistoryItem,
  Interruption,
  PointStatus,
  Snapshot,
  SnapshotRequest,
} from './alerts.ts'

const CLOSE_TIMES_SECONDS = 60
const RETURN_WARNING_MINUTES = 2

const REFRESH_MS = 30_000
const RETRY_MS = 5_000
const FAILURES_WITHOUT_CONNECTION = 2

const CHANGED_CODES = ['PT404', 'PT409', '42501']

const minutesBetween = (start: Date, end: Date) => (end.getTime() - start.getTime()) / 60_000

export function isLate(alert: Alert, { lateAlertMinutes }: Pick<AlertLimits, 'lateAlertMinutes'>): boolean {
  return alert.createdAt.getTime() - alert.detectedAt.getTime() > lateAlertMinutes * 60_000
}

export function showsBothTimes(alert: Alert): boolean {
  return Math.abs(alert.createdAt.getTime() - alert.detectedAt.getTime()) >= CLOSE_TIMES_SECONDS * 1000
}

export function secondsFromSignal(snapshot: Snapshot, alert: Alert): number {
  return Math.round((snapshot.capturedAt.getTime() - alert.detectedAt.getTime()) / 1000)
}

export function isTimeApproximate(snapshot: Snapshot, alert: Alert): boolean {
  return snapshot.requestId === null && secondsFromSignal(snapshot, alert) !== 0
}

export function signalSnapshot(snapshots: Snapshot[], alert: Alert): Snapshot | undefined {
  return snapshots.toSorted(
    (a, b) => Math.abs(secondsFromSignal(a, alert)) - Math.abs(secondsFromSignal(b, alert)),
  )[0]
}

export function alertsTimeline(alerts: Alert[]): Alert[] {
  return alerts.toSorted((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
}

export function waitingAlerts(alerts: Alert[]): Alert[] {
  return alerts
    .filter((alert) => alert.status === 'new')
    .toSorted((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
}

export function isHandledBy(alert: Alert, operatorId: string): boolean {
  return alert.status === 'acknowledged' && alert.assignedTo === operatorId
}

export function alertInHands(alerts: Alert[], operatorId: string): Alert | undefined {
  const handled = alerts.filter((alert) => isHandledBy(alert, operatorId))
  return handled.find(({ id, caseId }) => id === caseId) ?? handled[0]
}

export function alertsInCase(alert: Alert, alerts: Alert[]): Alert[] {
  if (alert.caseId === null) return [alert]
  const startedCase = ({ id, caseId }: Alert) => Number(id === caseId)
  return alerts
    .filter(({ caseId }) => caseId === alert.caseId)
    .toSorted((a, b) => startedCase(b) - startedCase(a) || a.createdAt.getTime() - b.createdAt.getTime())
}

export function inSameLocation(a: Alert, b: Alert, points: Point[]): boolean {
  const locationOf = ({ pointId }: Alert) => points.find(({ id }) => id === pointId)?.locationId
  return locationOf(a) !== undefined && locationOf(a) === locationOf(b)
}

export function canOpen(alert: Alert, alerts: Alert[], operatorId: string, points: Point[]): boolean {
  const inHands = alertInHands(alerts, operatorId)
  if (!inHands) return alert.status === 'new' || alert.status === 'pending_close'
  return isHandledBy(alert, operatorId) || (alert.status === 'new' && inSameLocation(alert, inHands, points))
}

export function hasOpenAlerts(alerts: Alert[]): boolean {
  return alerts.some(({ status }) => status !== 'ended' && status !== 'dismissed')
}

export function lastOperatorName(events: AlertEvent[]): string | undefined {
  return events.findLast((event) => event.type === 'operator_left')?.userName
}

export function historyOf(events: AlertEvent[]): HistoryItem[] {
  return events.reduce<HistoryItem[]>((history, event) => {
    const last = history.at(-1)
    const joinedAgain = event.type === 'case_joined' && last?.type === 'case_joined' && last.userName === event.userName
    return joinedAgain
      ? [...history.slice(0, -1), { ...event, count: last.count + 1 }]
      : [...history, { ...event, count: 1 }]
  }, [])
}

export function countNew(alerts: Alert[]): number {
  return alerts.filter((alert) => alert.status === 'new').length
}

export function pointStatus(point: Point, alerts: Alert[]): PointStatus {
  const own = alerts.filter((alert) => alert.pointId === point.id)
  if (own.some((alert) => alert.status === 'new')) return 'new'
  if (own.some((alert) => alert.status === 'acknowledged')) return 'acknowledged'
  return point.connection
}

export function interruptionDuringAlert(point: Point, alerts: Alert[]): Interruption | undefined {
  if (point.connection === 'online' || pointStatus(point, alerts) === point.connection) return undefined
  return point.connection
}

export function isPointIn(status: PointStatus, point: Point, alerts: Alert[]): boolean {
  return pointStatus(point, alerts) === status || interruptionDuringAlert(point, alerts) === status
}

export function handlingCheck(
  alert: Alert,
  now: Date,
  { alertResolveMinutes }: Pick<AlertLimits, 'alertResolveMinutes'>,
): HandlingCheck | null {
  if (alert.status !== 'acknowledged' || !alert.assignedAt) return null
  const minutesLeft = alertResolveMinutes - minutesBetween(alert.confirmedAt ?? alert.assignedAt, now)
  if (alert.helpCalledAt) return minutesLeft <= 0 ? { type: 'still-handling' } : null
  if (minutesLeft > RETURN_WARNING_MINUTES) return null
  return { type: 'returning', minutesLeft: Math.max(1, Math.ceil(minutesLeft)) }
}

export function canRequestSnapshot(
  snapshots: Snapshot[],
  { extraSnapshotsMax }: Pick<AlertLimits, 'extraSnapshotsMax'>,
): boolean {
  return snapshots.filter(({ requestId }) => requestId !== null).length < extraSnapshotsMax
}

export function snapshotRequestOf(
  { events, snapshots }: Pick<AlertDetails, 'events' | 'snapshots'>,
  now: Date,
): SnapshotRequest | null {
  const last = events.findLast(({ type }) => type === 'snapshot_requested')
  if (!last || snapshots.some(({ requestId }) => requestId !== null && requestId === last.requestId)) return null
  return now.getTime() - last.at.getTime() < rules.snapshots.answerSeconds * 1000 ? 'waiting' : 'failed'
}

export function currentTime(): Date {
  return alertsRepository.currentTime()
}

export async function loadAlerts(): Promise<Alert[]> {
  const [alerts] = await Promise.all([alertsRepository.loadAlerts(), alertsRepository.syncClock().catch(() => {})])
  return alerts
}

export interface Watcher {
  stop: () => void
  during: <T>(action: () => Promise<T>) => Promise<T>
}

function keepUpdated<T>(
  subscribe: (callback: () => void) => () => void,
  load: () => Promise<T | null>,
  onLoaded: (loaded: T, isCurrent: () => boolean) => Promise<void> | void,
): Watcher & { refresh: () => Promise<void> } {
  let watching = true
  let refreshing = false
  let changedMeanwhile = false
  let acting = 0
  let actions = 0

  const refresh = async () => {
    changedMeanwhile = true
    if (refreshing) return
    refreshing = true
    while (watching && changedMeanwhile) {
      changedMeanwhile = false
      const before = actions
      const isCurrent = () => watching && acting === 0 && actions === before
      const loaded = await load().catch(() => null)
      if (loaded !== null && isCurrent()) await onLoaded(loaded, isCurrent)
    }
    refreshing = false
  }

  const unsubscribe = subscribe(() => void refresh())
  const timer = setInterval(() => void refresh(), REFRESH_MS)
  return {
    refresh,
    stop: () => {
      watching = false
      unsubscribe()
      clearInterval(timer)
    },
    during: async (action) => {
      acting += 1
      actions += 1
      try {
        return await action()
      } finally {
        acting -= 1
        void refresh()
      }
    },
  }
}

export function watchAlerts(
  onAlerts: (alerts: Alert[], isCurrent: () => boolean) => Promise<void>,
  onConnection: (connected: boolean) => void,
): Watcher {
  let failures = 0
  let retry: ReturnType<typeof setTimeout> | undefined
  let watching = true

  const load = async () => {
    const alerts = await alertsRepository.loadAlerts().catch(() => null)
    if (!watching) return null
    clearTimeout(retry)
    failures = alerts ? 0 : failures + 1
    if (alerts) onConnection(true)
    if (failures === FAILURES_WITHOUT_CONNECTION) onConnection(false)
    if (failures > 0) retry = setTimeout(() => void watcher.refresh(), RETRY_MS)
    return alerts
  }

  const watcher = keepUpdated(alertsRepository.subscribeToAlerts, load, onAlerts)
  const clock = setInterval(() => void alertsRepository.syncClock().catch(() => {}), REFRESH_MS)
  return {
    during: watcher.during,
    stop: () => {
      watching = false
      watcher.stop()
      clearTimeout(retry)
      clearInterval(clock)
    },
  }
}

export function watchDetails(alertId: string, onDetails: (details: AlertDetails) => void): () => void {
  const images = new Map<string, string>()
  let watching = true
  const release = () => {
    images.forEach((url) => URL.revokeObjectURL(url))
    images.clear()
  }

  const { stop } = keepUpdated(
    (callback) => alertsRepository.subscribeToDetails(alertId, callback),
    async () => {
      const details = await alertsRepository.loadDetails(alertId, images)
      if (!watching) release()
      return details
    },
    onDetails,
  )
  return () => {
    watching = false
    stop()
    release()
  }
}

function failureOf(error: unknown): ActionResult {
  const code = (error as { code?: string } | null)?.code ?? ''
  if (CHANGED_CODES.includes(code)) return { status: 'changed' }
  return { status: code ? 'refused' : 'unavailable' }
}

async function attempt(action: () => Promise<Alert[] | void>): Promise<ActionResult> {
  try {
    return { status: 'done', alerts: (await action()) ?? [] }
  } catch (error) {
    return failureOf(error)
  }
}

export async function takeAlert(alertId: string, operatorId: string): Promise<ActionResult> {
  try {
    const alert = await alertsRepository.takeAlert(alertId)
    if (isHandledBy(alert, operatorId)) return { status: 'done', alerts: [alert] }
    if (alert.status !== 'acknowledged' || !alert.assignedTo) return { status: 'changed' }
    return { status: 'taken', alert, by: await alertsRepository.operatorName(alert.assignedTo).catch(() => null) }
  } catch (error) {
    return failureOf(error)
  }
}

export function recordSnapshotsViewed(alertId: string): Promise<ActionResult> {
  return attempt(() => alertsRepository.recordSnapshotsViewed(alertId))
}

export function markAsSameCase(alertId: string): Promise<ActionResult> {
  return attempt(() => alertsRepository.markAsSameCase(alertId))
}

export function markAsAnotherCase(alertId: string): Promise<ActionResult> {
  return attempt(() => alertsRepository.markAsAnotherCase(alertId))
}

export function recordEmergencyCall(alertId: string, calledNumber: string): Promise<ActionResult> {
  return attempt(() => alertsRepository.recordEmergencyCall(alertId, calledNumber))
}

export function keepHandlingCase(alertId: string): Promise<ActionResult> {
  return attempt(() => alertsRepository.keepHandlingCase(alertId))
}

export function finishCase(alertId: string, outcome: AlertOutcome): Promise<ActionResult> {
  return attempt(() => alertsRepository.finishCase(alertId, outcome))
}

export function leaveCaseOpen(): Promise<ActionResult> {
  return attempt(() => alertsRepository.leaveCaseOpen())
}

export function requestSnapshot(alertId: string): Promise<ActionResult> {
  return attempt(() => alertsRepository.requestSnapshot(alertId))
}
