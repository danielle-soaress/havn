import { useEffect, useState } from 'react'
import { isLate, type OpenAlert } from '@/domain/alerts/alerts.ts'
import { wantsSampleArrival } from '../config.ts'
import { arrivingAlert, openAlerts } from '../sampleData.ts'

const ARRIVAL_DELAY_MS = 1500

export function useSampleAlerts() {
  const [simulating] = useState(
    () => import.meta.env.VITE_APP_ENV !== 'prod' && wantsSampleArrival(window.location.search),
  )
  const [alerts, setAlerts] = useState<OpenAlert[]>(simulating ? openAlerts : [arrivingAlert, ...openAlerts])
  const [arriving, setArriving] = useState<OpenAlert | null>(null)

  useEffect(() => {
    if (!simulating) return
    const timer = setTimeout(() => {
      setAlerts([arrivingAlert, ...openAlerts])
      if (!isLate(arrivingAlert)) setArriving(arrivingAlert)
    }, ARRIVAL_DELAY_MS)
    return () => clearTimeout(timer)
  }, [simulating])

  return { alerts, arriving, closeArrival: () => setArriving(null) }
}
