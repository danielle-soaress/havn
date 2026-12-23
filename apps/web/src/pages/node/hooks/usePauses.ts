import { useEffect, useState } from 'react'

const KEEP = 20

export interface Pause {
  from: Date
  to: Date | null
}

export function usePauses(active: boolean): Pause[] {
  const [pauses, setPauses] = useState<Pause[]>([])

  useEffect(() => {
    if (!active) return
    const onChange = () => {
      const now = new Date()
      if (document.visibilityState === 'hidden') {
        setPauses((old) => [{ from: now, to: null }, ...old].slice(0, KEEP))
      } else {
        setPauses((old) => old.map((p) => (p.to === null ? { ...p, to: now } : p)))
      }
    }
    document.addEventListener('visibilitychange', onChange)
    return () => document.removeEventListener('visibilitychange', onChange)
  }, [active])

  return pauses
}
