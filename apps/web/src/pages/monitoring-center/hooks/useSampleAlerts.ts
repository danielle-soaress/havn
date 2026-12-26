import { useEffect, useState } from 'react'
import { isLate, type AlertEvent, type AlertOutcome, type OpenAlert } from '@/domain/alerts/alerts.ts'
import { sampleArrival } from '../config.ts'
import { alertDetails, arrivingAlert, closedCount as sampleClosedCount, now, openAlerts } from '../sampleData.ts'

const ARRIVAL_DELAY_MS = 1500

export function useSampleAlerts(userName: string, ready: boolean) {
  const [simulating] = useState(() =>
    import.meta.env.VITE_APP_ENV === 'prod' ? null : sampleArrival(window.location.search),
  )
  const [alerts, setAlerts] = useState<OpenAlert[]>(simulating ? openAlerts : [arrivingAlert, ...openAlerts])
  const [details, setDetails] = useState(alertDetails)
  const [closedCount, setClosedCount] = useState(sampleClosedCount)
  const [arriving, setArriving] = useState<OpenAlert | null>(null)
  const [openedId, setOpenedId] = useState<string | null>(simulating === 'during-another' ? 'alert-3' : null)

  useEffect(() => {
    if (!simulating || !ready) return
    const timer = setTimeout(() => {
      setAlerts((current) => [arrivingAlert, ...current])
      if (!isLate(arrivingAlert)) setArriving(arrivingAlert)
    }, ARRIVAL_DELAY_MS)
    return () => clearTimeout(timer)
  }, [simulating, ready])

  const openedAlert = ready && alerts.find(({ id }) => id === openedId)

  const record = (id: string, events: Pick<AlertEvent, 'type' | 'calledNumber'>[]) =>
    setDetails((current) => ({
      ...current,
      [id]: {
        ...current[id],
        events: [...current[id].events, ...events.map((event) => ({ ...event, at: now, userName }))],
      },
    }))

  const openAlert = (id: string) => {
    const isNew = alerts.some((alert) => alert.id === id && alert.status === 'new')
    if (isNew) {
      setAlerts((current) => current.map((alert) => (alert.id === id ? { ...alert, status: 'acknowledged' } : alert)))
    }
    record(id, [...(isNew ? [{ type: 'acknowledged' as const }] : []), { type: 'snapshots_viewed' }])
    setArriving(null)
    setOpenedId(id)
  }

  const recordCall = (calledNumber: string) => {
    if (openedId) record(openedId, [{ type: 'police_called', calledNumber }])
  }

  const finishAlert = (_outcome: AlertOutcome) => {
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
