import { gestureRules } from '@havn/sfh-detector'

const { timing, presets } = gestureRules
const LONGEST_GAP_MS = timing.dropout_tolerance_ms
const WHOLE_SIGNAL_MS = timing.pose_min_hold_ms + presets.standard.fist_hold_ms
const TOO_SLOW_AFTER_MS = 10_000
const CHECK_EVERY_MS = 1_000

export type DetectionPace = 'starting' | 'enough' | 'too-slow'

export interface PaceWatch {
  sawFrame: (at: number) => void
  stop: () => void
}

export function watchPace(onPace: (pace: DetectionPace) => void): PaceWatch {
  let waitingSince = 0
  let steadySince = 0
  let lastFrameAt = 0
  let couldSeeSignalAt: number | null = null

  const pace = (): DetectionPace => {
    if (document.visibilityState === 'hidden') return 'starting'
    if (performance.now() - (couldSeeSignalAt ?? waitingSince) > TOO_SLOW_AFTER_MS) return 'too-slow'
    return couldSeeSignalAt === null ? 'starting' : 'enough'
  }
  const tell = () => onPace(pace())
  const startOver = () => {
    waitingSince = steadySince = lastFrameAt = performance.now()
    couldSeeSignalAt = null
    tell()
  }

  startOver()
  const timer = setInterval(tell, CHECK_EVERY_MS)
  document.addEventListener('visibilitychange', startOver)
  return {
    sawFrame: (at) => {
      if (at - lastFrameAt > LONGEST_GAP_MS) steadySince = at
      lastFrameAt = at
      if (at - steadySince >= WHOLE_SIGNAL_MS) couldSeeSignalAt = at
    },
    stop: () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', startOver)
    },
  }
}
