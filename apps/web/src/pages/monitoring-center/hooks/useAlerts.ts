import { useEffect, useEffectEvent, useState } from 'react'
import {
  alertInHands,
  alertsInCase,
  canOpen,
  finishAlerts,
  isLate,
  joinCase as sendJoin,
  recordEvents,
  splitCase as sendSplit,
  takeAlert,
} from '@/domain/alerts/alerts-service.ts'
import type { Alert, AlertOutcome, AlertsData, NewAlertEvent, Operator } from '@/domain/alerts/alerts.ts'
import type { Point } from '@/domain/points/points.ts'
import { alertHash, alertIdFromHash } from '../navigation.ts'
import { useHash } from './useHash.ts'

const ARRIVAL_DELAY_MS = 1500

function show(alert: Alert) {
  window.location.hash = alertHash(alert.id)
}

export function useAlerts(initial: AlertsData, points: Point[], operator: Operator, ready: boolean) {
  const [alerts, setAlerts] = useState(initial.alerts)
  const [details, setDetails] = useState(initial.details)
  const [arriving, setArriving] = useState<Alert | null>(null)
  const openedId = alertIdFromHash(useHash())

  const inHands = alertInHands(alerts, operator.id)
  const opened = alerts.find(
    (alert) =>
      alert.id === openedId && (inHands || alert.status !== 'new') && canOpen(alert, alerts, operator.id, points),
  )

  const replace = (...changed: Alert[]) =>
    setAlerts((current) => current.map((alert) => changed.find(({ id }) => id === alert.id) ?? alert))

  const record = async (id: string, events: NewAlertEvent[]) => {
    const recorded = await recordEvents(id, events, operator.name)
    setDetails((current) => ({
      ...current,
      [id]: { ...current[id], events: [...current[id].events, ...recorded] },
    }))
  }

  const openAlert = async (alert: Alert) => {
    if (!canOpen(alert, alerts, operator.id, points)) return
    setArriving(null)
    if (alert.status === 'new' && !inHands) {
      replace(await takeAlert(alert, operator))
      void record(alert.id, [{ type: 'acknowledged' }, { type: 'snapshots_viewed' }])
    } else if (alert.status !== 'acknowledged') {
      void record(alert.id, [{ type: 'snapshots_viewed' }])
    }
    show(alert)
  }

  const continueAlert = async (alert: Alert) => {
    setArriving(null)
    replace(await takeAlert(alert, operator))
    void record(alert.id, [{ type: 'acknowledged' }])
  }

  const joinCase = async (alert: Alert) => {
    if (!inHands) return
    replace(...(await sendJoin(alert, inHands)))
    void record(inHands.id, [{ type: 'case_joined' }])
    void record(alert.id, [{ type: 'acknowledged' }])
    show(inHands)
  }

  const splitCase = async (alert: Alert) => {
    const [next] = alertsInCase(alert, alerts).filter(({ id }) => id !== alert.id)
    if (!next) return
    replace(await sendSplit(alert))
    void record(next.id, [{ type: 'case_split' }])
    void record(alert.id, [{ type: 'case_split' }])
    show(next)
  }

  const recordCall = (alert: Alert, calledNumber: string) => {
    for (const { id } of alertsInCase(alert, alerts)) void record(id, [{ type: 'police_called', calledNumber }])
  }

  const finishAlert = async (alert: Alert, outcome: AlertOutcome) => {
    replace(...(await finishAlerts(alertsInCase(alert, alerts), outcome)))
    setArriving(null)
    window.location.hash = '#alerts'
  }

  const showInHands = useEffectEvent(() => {
    if (inHands) show(inHands)
  })

  useEffect(() => {
    const { arriving: newest } = initial
    if (!newest || !ready) return
    showInHands()
    const arrival = setTimeout(() => {
      setAlerts((current) => [newest, ...current])
      if (!isLate(newest)) setArriving(newest)
    }, ARRIVAL_DELAY_MS)
    return () => clearTimeout(arrival)
  }, [initial, ready])

  return {
    alerts,
    arriving,
    inHands,
    opened: opened ? { alert: opened, details: details[opened.id] } : null,
    openAlert,
    continueAlert,
    joinCase,
    splitCase,
    recordCall,
    finishAlert,
  }
}
