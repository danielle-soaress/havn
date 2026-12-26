import { useEffect, useState } from 'react'
import { currentTime } from '@/domain/alerts/alerts-service.ts'

const TICK_MS = 1000

export function useNow(): Date {
  const [now, setNow] = useState(currentTime)

  useEffect(() => {
    const tick = setInterval(() => setNow(currentTime()), TICK_MS)
    return () => clearInterval(tick)
  }, [])

  return now
}
