import { useEffect, useState } from 'react'
import { durationOf, nextMoment, type StoryMoment } from '../lib/alertStory.ts'
import { reducedMotion } from '@/pages/landing/lib/reducedMotion.ts'

export function useAlertStory(playing: boolean) {
  const [moment, setMoment] = useState<StoryMoment>(reducedMotion ? 'signalArrives' : 'calm')

  useEffect(() => {
    if (!playing || reducedMotion) return
    const timer = setTimeout(() => setMoment(nextMoment(moment)), durationOf(moment))
    return () => clearTimeout(timer)
  }, [playing, moment])

  return moment
}
