import { useEffect, useEffectEvent, useRef, useState } from 'react'
import {
  alertInHands,
  alertsInCase,
  applyTimeLimits,
  canOpen,
  confirmHandling as sendConfirmation,
  currentTime,
  finishAlerts,
  joinCase as sendJoin,
  loadDetails,
  markHelpCalled,
  mergeReceived,
  recordEvents,
  requestSnapshot as sendSnapshotRequest,
  splitCase as sendSplit,
  takeAlert,
  watchAlerts,
} from '@/domain/alerts/alerts-service.ts'
import type {
  Alert,
  AlertDetails,
  AlertOutcome,
  AlertsData,
  NewAlertEvent,
  SnapshotRequest,
} from '@/domain/alerts/alerts.ts'
import type { SignedInUser } from '@/domain/accounts/accounts.ts'
import type { PointsData } from '@/domain/points/points.ts'
import { arrivalNotice, keepNotice, limitNotice, receivedNotice, type Notice } from '../lib/alertNotices.ts'
import { placeAlerts } from '../lib/loadCenter.ts'
import { alertHash, alertIdFromHash } from '../navigation.ts'
import { useHash } from './useHash.ts'

const ARRIVAL_DELAY_MS = 1500
const LIMITS_CHECK_MS = 1000

const noDetails: AlertDetails = { snapshots: [], events: [], gps: null, previous: [] }

function show(alert: Alert) {
  window.location.hash = alertHash(alert.id)
}

export function useAlerts(initial: AlertsData, initialPoints: PointsData, operator: SignedInUser, ready: boolean) {
  const [pointsData, setPointsData] = useState(initialPoints)
  const { points } = pointsData
  const received = useRef(initial.alerts)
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
      [id]: { ...(current[id] ?? noDetails), events: [...(current[id] ?? noDetails).events, ...recorded] },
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
      [id]: { ...(current[id] ?? noDetails), snapshots: [...(current[id] ?? noDetails).snapshots, snapshot] },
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
    if (!ready || !initial.simulated) return
    const check = setInterval(() => void enforceTimeLimits(), LIMITS_CHECK_MS)
    return () => clearInterval(check)
  }, [initial, ready])

  const receive = useEffectEvent(async (loaded: Alert[]) => {
    const placed = await placeAlerts(loaded, operator, pointsData)
    const previous = received.current
    received.current = placed.alerts
    setPointsData(placed.pointsData)
    setAlerts((current) => mergeReceived(current, previous, placed.alerts))
    const next = receivedNotice(previous, placed.alerts, operator.id)
    setNotice((current) => next ?? keepNotice(current, placed.alerts, initial.alerts))
  })

  useEffect(() => {
    if (!initial.simulated) return watchAlerts((loaded) => receive(loaded))
  }, [initial])

  const openedAlertId = opened?.id
  const showDetails = useEffectEvent((id: string, loaded: AlertDetails) => {
    setDetails((current) => {
      const { events, snapshots } = current[id] ?? noDetails
      const recorded = events.filter(({ type }) => type !== 'signal_confirmed' && type !== 'signal_repeated')
      return { ...current, [id]: { ...loaded, snapshots, events: [...loaded.events, ...recorded] } }
    })
  })

  useEffect(() => {
    if (!openedAlertId || initial.simulated) return
    loadDetails(openedAlertId).then(
      (loaded) => showDetails(openedAlertId, loaded),
      () => {},
    )
  }, [initial, openedAlertId])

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
    pointsData,
    alerts,
    notice,
    closeNotice,
    inHands,
    opened: opened
      ? { alert: opened, details: details[opened.id] ?? noDetails, snapshotRequest: snapshotRequests[opened.id] }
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
