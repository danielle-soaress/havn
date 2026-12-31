import { useEffect, useState } from 'react'
import { reducedMotion } from '@/pages/landing/lib/reducedMotion.ts'
import { useOnScreen } from '@/pages/landing/hooks/useOnScreen.ts'

export function useTakingTurns<Target extends Element>(howMany: number, turnMs: number) {
  const { ref, onScreen } = useOnScreen<Target>()
  const [current, setCurrent] = useState(0)
  const [held, setHeld] = useState(false)

  useEffect(() => {
    if (!onScreen || held || reducedMotion) return
    const timer = setTimeout(() => setCurrent((current + 1) % howMany), turnMs)
    return () => clearTimeout(timer)
  }, [onScreen, held, current, howMany, turnMs])

  const holdAt = (index: number) => {
    setCurrent(index)
    setHeld(true)
  }

  return { ref, onScreen, current, holdAt, letGo: () => setHeld(false) }
}
