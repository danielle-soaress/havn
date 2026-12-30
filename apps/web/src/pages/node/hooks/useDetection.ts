import type { Preset } from '@havn/sfh-detector'
import { useEffect, useEffectEvent, useState, type RefObject } from 'react'
import type { DetectionPace } from '@/domain/detection/detection-pace.ts'
import { createDetector, type FrameResult } from '@/domain/detection/detection.ts'

export function useDetection(
  videoRef: RefObject<HTMLVideoElement | null>,
  stream: MediaStream | null,
  preset: Preset,
  onFrame: (result: FrameResult) => void,
) {
  const [detector] = useState(createDetector)
  const [ready, setReady] = useState(false)
  const [pace, setPace] = useState<DetectionPace>('starting')
  const [error, setError] = useState('')
  const frame = useEffectEvent(onFrame)

  useEffect(() => () => detector.close(), [detector])

  useEffect(() => {
    const video = videoRef.current
    if (!video || !stream) return
    return detector.watch(video, preset, {
      ready: () => {
        setReady(true)
        setError('')
      },
      frame: (result) => frame(result),
      pace: setPace,
      stopped: (e) => setError(e instanceof Error ? e.message : String(e)),
    })
  }, [detector, videoRef, stream, preset])

  return { ready, pace, error }
}
