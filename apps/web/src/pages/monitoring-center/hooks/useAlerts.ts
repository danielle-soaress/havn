import { useEffect, useEffectEvent, useState } from 'react'
import {
  alertInHands,
  alertsInCase,
  applyTimeLimits,
  canOpen,
  confirmHandling as sendConfirmation,
  currentTime,
  finishAlerts,
  isLate,
  joinCase as sendJoin,
  markHelpCalled,
  recordEvents,
  requestSnapshot as sendSnapshotRequest,
  splitCase as sendSplit,
  takeAlert,
} from '@/domain/alerts/alerts-service.ts'
import type {
  Alert,
  AlertOutcome,
  AlertsData,
  NewAlertEvent,
  Operator,
  SnapshotRequest,
  TimeLimitChange,
} from '@/domain/alerts/alerts.ts'
import type { Point } from '@/domain/points/points.ts'
import { alertHash, alertIdFromHash } from '../navigation.ts'
import { useHash } from './useHash.ts'

const ARRIVAL_DELAY_MS = 1500
const LIMITS_CHECK_MS = 1000

export interface EmergencyNotice {
  type: 'new' | 'unanswered' | 'other-unit'
  alert: Alert
}

export type Notice = EmergencyNotice | { type: 'taken'; alert: Alert; by: string } | { type: 'returned' }

function arrivalNotice(alert: Alert): Notice | null {
  if (alert.fromOtherUnit) return { type: 'other-unit', alert }
  return isLate(alert) ? null : { type: 'new', alert }
}

function limitNotice(changes: TimeLimitChange[], inHands?: Alert): Notice | null {
  const returned = changes.filter(({ event }) => event === 'returned_to_unit').map(({ alert }) => alert)
  if (returned.some(({ id }) => id === inHands?.id)) return { type: 'returned' }
  if (returned.length > 0) return { type: 'new', alert: returned[0] }
  const unanswered = changes.find(({ alert, event }) => event === 'unit_notified' && !alert.fromOtherUnit)
  return unanswered ? { type: 'unanswered', alert: unanswered.alert } : null
}

function show(alert: Alert) {
  window.location.hash = alertHash(alert.id)
}

export function useAlerts(initial: AlertsData, points: Point[], operator: Operator, ready: boolean) {
  const [alerts, setAlerts] = useState(initial.alerts)
  const [details, setDetails] = useState(initial.details)
  const [snapshotRequests, setSnapshotRequests] = useState<Record<string, SnapshotRequest | undefined>>({})
  const [notice, setNotice] = useState<Notice | null>(null)
  const openedId = alertIdFromHash(useHash())

  const inHands = alertInHands(alerts, operator.id)
  const opened = alerts.find(
    (alert) =>
      alert.id === openedId && (inHands || alert.status !== 'new') && canOpen(alert, alerts, operator.id, points),
  )

  const replace = (...changed: Alert[]) =>
    setAlerts((current) => current.map((alert) => changed.find(({ id }) => id === alert.id) ?? alert))

  const record = async (id: string, events: NewAlertEvent[], userName?: string) => {
    const recorded = await recordEvents(id, events, userName)
    setDetails((current) => ({
      ...current,
      [id]: { ...current[id], events: [...current[id].events, ...recorded] },
    }))
  }

  const recordOwn = (id: string, ...events: NewAlertEvent[]) => void record(id, events, operator.name)

  const take = async (alert: Alert): Promise<boolean> => {
    const { alert: taken, takenBy } = await takeAlert(alert, operator)
    replace(taken)
    setNotice(takenBy === null ? null : { type: 'taken', alert, by: takenBy })
    return takenBy === null
  }

  const openAlert = async (alert: Alert) => {
    if (!canOpen(alert, alerts, operator.id, points)) return
    setNotice(null)
    if (alert.status === 'new' && !inHands) {
      if (!(await take(alert))) return
      recordOwn(alert.id, { type: 'acknowledged' }, { type: 'snapshots_viewed' })
    } else if (alert.status !== 'acknowledged') {
      recordOwn(alert.id, { type: 'snapshots_viewed' })
    }
    show(alert)
  }

  const continueAlert = async (alert: Alert) => {
    if (await take(alert)) recordOwn(alert.id, { type: 'acknowledged' })
  }

  const joinCase = async (alert: Alert) => {
    if (!inHands) return
    replace(...(await sendJoin(alert, inHands)))
    recordOwn(inHands.id, { type: 'case_joined' })
    recordOwn(alert.id, { type: 'acknowledged' })
    show(inHands)
  }

  const splitCase = async (alert: Alert) => {
    const [next] = alertsInCase(alert, alerts).filter(({ id }) => id !== alert.id)
    if (!next) return
    replace(await sendSplit(alert))
    recordOwn(next.id, { type: 'case_split' })
    recordOwn(alert.id, { type: 'case_split' })
    show(next)
  }

  const recordCall = async (alert: Alert, calledNumber: string) => {
    const inCase = alertsInCase(alert, alerts)
    for (const { id } of inCase) recordOwn(id, { type: 'police_called', calledNumber })
    replace(...(await markHelpCalled(inCase)))
  }

  const requestSnapshot = async (alert: Alert) => {
    const { id } = alert
    setSnapshotRequests((current) => ({ ...current, [id]: 'waiting' }))
    recordOwn(id, { type: 'snapshot_requested' })
    const snapshot = await sendSnapshotRequest(alert)
    setSnapshotRequests((current) => ({ ...current, [id]: snapshot ? undefined : 'failed' }))
    if (!snapshot) return
    setDetails((current) => ({
      ...current,
      [id]: { ...current[id], snapshots: [...current[id].snapshots, snapshot] },
    }))
  }

  const confirmHandling = async (alert: Alert) => {
    replace(...(await sendConfirmation(alertsInCase(alert, alerts))))
  }

  const finishAlert = async (alert: Alert, outcome: AlertOutcome) => {
    replace(...(await finishAlerts(alertsInCase(alert, alerts), outcome)))
    closeNotice()
  }

  const closeNotice = () => {
    setNotice(null)
    window.location.hash = '#central'
  }

  const enforceTimeLimits = useEffectEvent(async () => {
    const changes = await applyTimeLimits(alerts, currentTime())
    if (changes.length === 0) return
    replace(...changes.map(({ alert }) => alert))
    for (const { alert, event } of changes) void record(alert.id, [{ type: event }])
    const next = limitNotice(changes, inHands)
    if (next) setNotice(next)
  })

  useEffect(() => {
    if (!ready) return
    const check = setInterval(() => void enforceTimeLimits(), LIMITS_CHECK_MS)
    return () => clearInterval(check)
  }, [ready])

  const showInHands = useEffectEvent(() => {
    if (inHands) show(inHands)
  })

  useEffect(() => {
    const { arriving: newest } = initial
    if (!newest || !ready) return
    showInHands()
    const arrival = setTimeout(() => {
      setAlerts((current) => [newest, ...current])
      setNotice(arrivalNotice(newest))
    }, ARRIVAL_DELAY_MS)
    return () => clearTimeout(arrival)
  }, [initial, ready])

  return {
    alerts,
    notice,
    closeNotice,
    inHands,
    opened: opened
      ? { alert: opened, details: details[opened.id], snapshotRequest: snapshotRequests[opened.id] }
      : null,
    openAlert,
    continueAlert,
    joinCase,
    splitCase,
    recordCall,
    requestSnapshot,
    confirmHandling,
    finishAlert,
  }
}
