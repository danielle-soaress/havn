import { useEffect, useState } from 'react'
import { finishAlert as sendOutcome, isLate, recordEvents } from '@/domain/alerts/alerts-service.ts'
import type { AlertOutcome, AlertsData, NewAlertEvent, OpenAlert } from '@/domain/alerts/alerts.ts'
import { sampleArrival } from '../config.ts'

const ARRIVAL_DELAY_MS = 1500

export function useAlerts(initial: AlertsData, userName: string, ready: boolean) {
  const [simulating] = useState(() =>
    import.meta.env.VITE_APP_ENV === 'prod' ? null : sampleArrival(window.location.search),
  )
  const [alerts, setAlerts] = useState(simulating ? initial.open.slice(1) : initial.open)
  const [details, setDetails] = useState(initial.details)
  const [closedCount, setClosedCount] = useState(initial.closedCount)
  const [arriving, setArriving] = useState<OpenAlert | null>(null)
  const [openedId, setOpenedId] = useState<string | null>(() =>
    simulating === 'during-another' ? (initial.open.find(({ status }) => status === 'acknowledged')?.id ?? null) : null,
  )

  useEffect(() => {
    if (!simulating || !ready) return
    const [newest] = initial.open
    const timer = setTimeout(() => {
      setAlerts((current) => [newest, ...current])
      if (!isLate(newest)) setArriving(newest)
    }, ARRIVAL_DELAY_MS)
    return () => clearTimeout(timer)
  }, [simulating, ready, initial])

  const openedAlert = ready && alerts.find(({ id }) => id === openedId)

  const record = async (id: string, events: NewAlertEvent[]) => {
    const recorded = await recordEvents(id, events, userName)
    setDetails((current) => ({
      ...current,
      [id]: { ...current[id], events: [...current[id].events, ...recorded] },
    }))
  }

  const openAlert = (id: string) => {
    const isNew = alerts.some((alert) => alert.id === id && alert.status === 'new')
    if (isNew) {
      setAlerts((current) => current.map((alert) => (alert.id === id ? { ...alert, status: 'acknowledged' } : alert)))
    }
    void record(id, [...(isNew ? [{ type: 'acknowledged' as const }] : []), { type: 'snapshots_viewed' }])
    setArriving(null)
    setOpenedId(id)
  }

  const recordCall = (calledNumber: string) => {
    if (openedId) void record(openedId, [{ type: 'police_called', calledNumber }])
  }

  const finishAlert = (outcome: AlertOutcome) => {
    if (!openedId) return
    void sendOutcome(openedId, outcome)
    setAlerts((current) => current.filter(({ id }) => id !== openedId))
    setClosedCount((current) => current + 1)
    setOpenedId(null)
  }

  return {
    alerts,
    closedCount,
    arriving,
    opened: openedAlert ? { alert: openedAlert, details: details[openedAlert.id] } : null,
    openAlert,
    recordCall,
    finishAlert,
    closeAlert: () => setOpenedId(null),
  }
}
