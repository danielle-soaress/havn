import { useEffect, useEffectEvent, useState } from 'react'
import {
  alertInHands,
  canOpen,
  finishAlert as sendOutcome,
  isLate,
  recordEvents,
  takeAlert,
  waitingAlerts,
} from '@/domain/alerts/alerts-service.ts'
import type { Alert, AlertOutcome, AlertsData, NewAlertEvent, Operator } from '@/domain/alerts/alerts.ts'
import { sampleArrival } from '../config.ts'
import { alertHash, alertIdFromHash } from '../navigation.ts'
import { useHash } from './useHash.ts'

const ARRIVAL_DELAY_MS = 1500

export function useAlerts(initial: AlertsData, operator: Operator, ready: boolean) {
  const [simulating] = useState(() =>
    import.meta.env.VITE_APP_ENV === 'prod' ? null : sampleArrival(window.location.search),
  )
  const [alerts, setAlerts] = useState(simulating ? initial.alerts.slice(1) : initial.alerts)
  const [details, setDetails] = useState(initial.details)
  const [arriving, setArriving] = useState<Alert | null>(null)
  const openedId = alertIdFromHash(useHash())

  const inHands = alertInHands(alerts, operator.id)
  const opened = alerts.find(
    (alert) => alert.id === openedId && alert.status !== 'new' && canOpen(alert, alerts, operator.id),
  )

  const replace = (changed: Alert) =>
    setAlerts((current) => current.map((alert) => (alert.id === changed.id ? changed : alert)))

  const record = async (id: string, events: NewAlertEvent[]) => {
    const recorded = await recordEvents(id, events, operator.name)
    setDetails((current) => ({
      ...current,
      [id]: { ...current[id], events: [...current[id].events, ...recorded] },
    }))
  }

  const openAlert = async (alert: Alert) => {
    if (!canOpen(alert, alerts, operator.id)) return
    setArriving(null)
    if (alert.status === 'new') {
      replace(await takeAlert(alert, operator))
      void record(alert.id, [{ type: 'acknowledged' }, { type: 'snapshots_viewed' }])
    } else if (alert.status === 'pending_close') {
      void record(alert.id, [{ type: 'snapshots_viewed' }])
    }
    window.location.hash = alertHash(alert.id)
  }

  const continueAlert = async (alert: Alert) => {
    setArriving(null)
    replace(await takeAlert(alert, operator))
    void record(alert.id, [{ type: 'acknowledged' }])
  }

  const recordCall = (alert: Alert, calledNumber: string) => {
    void record(alert.id, [{ type: 'police_called', calledNumber }])
  }

  const finishAlert = async (alert: Alert, outcome: AlertOutcome) => {
    replace(await sendOutcome(alert, outcome))
    setArriving(null)
    window.location.hash = '#alerts'
  }

  const openLongestWaiting = useEffectEvent(() => {
    const [longest] = waitingAlerts(alerts)
    if (longest) void openAlert(longest)
  })

  useEffect(() => {
    if (!simulating || !ready) return
    const [newest] = initial.alerts
    const opening = setTimeout(() => {
      if (simulating === 'during-another') openLongestWaiting()
    })
    const arrival = setTimeout(() => {
      setAlerts((current) => [newest, ...current])
      if (!isLate(newest)) setArriving(newest)
    }, ARRIVAL_DELAY_MS)
    return () => {
      clearTimeout(opening)
      clearTimeout(arrival)
    }
  }, [simulating, ready, initial])

  return {
    alerts,
    arriving,
    inHands,
    opened: opened ? { alert: opened, details: details[opened.id] } : null,
    openAlert,
    continueAlert,
    recordCall,
    finishAlert,
  }
}
