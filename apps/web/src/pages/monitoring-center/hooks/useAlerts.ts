import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import {
  alertInHands,
  alertsInCase,
  canOpen,
  keepHandlingCase as sendKeepHandling,
  finishCase,
  isHandledBy,
  markAsSameCase as sendSameCase,
  leaveCaseOpen,
  recordEmergencyCall,
  recordSnapshotsViewed,
  requestSnapshot as sendSnapshotRequest,
  markAsAnotherCase as sendAnotherCase,
  takeAlert,
  watchAlerts,
  watchDetails,
  type Watcher,
} from '@/domain/alerts/alerts-service.ts'
import type { ActionResult, Alert, AlertDetails, AlertOutcome } from '@/domain/alerts/alerts.ts'
import type { SignedInUser } from '@/domain/accounts/accounts.ts'
import {
  loadPoints,
  watchPoints,
  withConnection,
  withUnknownConnection,
  type LivePoints,
} from '@/domain/points/points-service.ts'
import type { PointsData } from '@/domain/points/points.ts'
import type { AlertLimits } from '@/domain/settings/settings.ts'
import { keepNotice, receivedNotice, type Notice } from '../lib/alertNotices.ts'
import { placeAlerts } from '../lib/loadCenter.ts'
import { alertHash, alertIdFromHash } from '../navigation.ts'
import { useHash } from './useHash.ts'

type Action = 'open' | 'call' | 'leave' | 'save'

export type ActionFailure =
  | { type: 'changed' | 'refused' }
  | { type: 'unavailable'; action: Action; retry: () => void }

function show(alert: Alert) {
  window.location.hash = alertHash(alert.id)
}

function showCenter() {
  window.location.hash = '#central'
}

export function useAlerts(
  initialAlerts: Alert[],
  initialPoints: PointsData,
  operator: SignedInUser,
  limits: AlertLimits,
) {
  const [pointsData, setPointsData] = useState(initialPoints)
  const [alerts, setAlerts] = useState(initialAlerts)
  const [details, setDetails] = useState<{ alertId: string; loaded: AlertDetails } | null>(null)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [failure, setFailure] = useState<ActionFailure | null>(null)
  const known = useRef(initialAlerts)
  const watcher = useRef<Watcher | null>(null)
  const pending = useRef(new Set<string>())
  const openedId = alertIdFromHash(useHash())
  const [live, setLive] = useState<LivePoints>(new Map())
  const [connected, setConnected] = useState(true)
  const points = useMemo(
    () => (connected ? withConnection(pointsData.points, live) : withUnknownConnection(pointsData.points)),
    [pointsData.points, live, connected],
  )

  const inHands = alertInHands(alerts, operator.id)
  const opened = alerts.find(
    (alert) =>
      alert.id === openedId && (inHands || alert.status !== 'new') && canOpen(alert, alerts, operator.id, points),
  )

  const replace = (changed: Alert[]) => {
    known.current = known.current.map((alert) => {
      const next = changed.find(({ id }) => id === alert.id)
      return next ? { ...next, fromOtherUnit: alert.fromOtherUnit } : alert
    })
    setAlerts(known.current)
  }

  const act = async (action: Action, id: string, send: () => Promise<ActionResult>, onDone?: () => void) => {
    if (pending.current.has(id)) return
    pending.current.add(id)
    setFailure(null)
    const result = await (watcher.current?.during(send) ?? send())
    pending.current.delete(id)

    if (result.status === 'done') {
      replace(result.alerts)
      onDone?.()
    } else if (result.status === 'taken') {
      replace([result.alert])
      setNotice({ type: 'taken', alert: result.alert, by: result.by })
    } else if (result.status !== 'unavailable') {
      setFailure({ type: result.status })
    } else {
      setFailure({ type: 'unavailable', action, retry: () => void act(action, id, send, onDone) })
    }
  }

  const openAlert = async (alert: Alert) => {
    if (!canOpen(alert, alerts, operator.id, points)) return
    const showOpened = () => {
      setNotice(null)
      show(alert)
    }
    if (isHandledBy(alert, operator.id)) return showOpened()
    const open = () =>
      alert.status === 'new' && !inHands ? takeAlert(alert.id, operator.id) : recordSnapshotsViewed(alert.id)
    await act('open', 'open', open, showOpened)
  }

  const continueAlert = (alert: Alert) => act('save', 'take', () => takeAlert(alert.id, operator.id))

  const markAsSameCase = async (alert: Alert) => {
    if (inHands) await act('save', 'join', () => sendSameCase(alert.id), () => show(inHands))
  }

  const markAsAnotherCase = async (alert: Alert) => {
    const next = alertsInCase(alert, alerts).find(({ id }) => id !== alert.id)
    if (next) await act('save', 'split', () => sendAnotherCase(alert.id), () => show(next))
  }

  const recordCall = (alert: Alert, calledNumber: string) =>
    act('call', `call-${calledNumber}`, () => recordEmergencyCall(alert.id, calledNumber))

  const requestSnapshot = (alert: Alert) => act('save', 'snapshot', () => sendSnapshotRequest(alert.id))

  const keepHandlingCase = (alert: Alert) => act('save', 'confirm', () => sendKeepHandling(alert.id))

  const finishAlert = (alert: Alert, outcome: AlertOutcome) =>
    act('save', 'finish', () => finishCase(alert.id, outcome), closeNotice)

  const leave = async (onLeft: () => void) => {
    if (!inHands) return onLeft()
    await act('leave', 'leave', leaveCaseOpen, onLeft)
  }

  const reloadPoints = async () => {
    const loaded = await loadPoints().catch(() => null)
    if (loaded) setPointsData(loaded)
  }

  const closeNotice = () => {
    setNotice(null)
    showCenter()
  }

  const receive = useEffectEvent(async (loaded: Alert[], isCurrent: () => boolean) => {
    const placed = await placeAlerts(loaded, operator, pointsData)
    if (!isCurrent()) return
    const next = receivedNotice(known.current, placed.alerts, operator.id, limits)
    known.current = placed.alerts
    setPointsData(placed.pointsData)
    setAlerts(placed.alerts)
    setNotice((current) => next ?? keepNotice(current, placed.alerts, initialAlerts, limits))
  })

  useEffect(() => {
    const watching = watchAlerts((loaded, isCurrent) => receive(loaded, isCurrent), setConnected)
    watcher.current = watching
    return () => {
      watcher.current = null
      watching.stop()
    }
  }, [])

  const watchedIds = pointsData.points.map(({ id }) => id).join(' ')
  useEffect(() => {
    if (watchedIds) return watchPoints(watchedIds.split(' '), setLive)
  }, [watchedIds])

  const openedAlertId = opened?.id
  useEffect(() => {
    if (openedAlertId) return watchDetails(openedAlertId, (loaded) => setDetails({ alertId: openedAlertId, loaded }))
  }, [openedAlertId])

  return {
    connected,
    pointsData: { ...pointsData, points },
    alerts,
    notice,
    closeNotice,
    failure,
    closeFailure: () => setFailure(null),
    inHands,
    opened: opened ? { alert: opened, details: details?.alertId === opened.id ? details.loaded : null } : null,
    openAlert,
    continueAlert,
    markAsSameCase,
    markAsAnotherCase,
    recordCall,
    requestSnapshot,
    keepHandlingCase,
    finishAlert,
    leave,
    reloadPoints,
  }
}
