import type { Preset } from '@havn/sfh-detector'
import type { HandLandmarker } from '@mediapipe/tasks-vision'
import { useEffect, useRef, useState, type RefObject } from 'react'
import type { DetectionPace } from '@/domain/detection/detection-pace.ts'
import { loadHandLandmarker, runDetection, type FrameResult } from '@/domain/detection/detection.ts'

export function useDetection(
  videoRef: RefObject<HTMLVideoElement | null>,
  stream: MediaStream | null,
  preset: Preset,
  onFrame: (result: FrameResult) => void,
) {
  const landmarkerRef = useRef<Promise<HandLandmarker> | null>(null)
  const onFrameRef = useRef(onFrame)
  const [ready, setReady] = useState(false)
  const [pace, setPace] = useState<DetectionPace>('starting')
  const [error, setError] = useState('')

  useEffect(() => {
    onFrameRef.current = onFrame
  })

  useEffect(
    () => () => {
      landmarkerRef.current?.then(
        (landmarker) => landmarker.close(),
        () => {},
      )
      landmarkerRef.current = null
    },
    [],
  )

  useEffect(() => {
    const video = videoRef.current
    if (!video || !stream) return

    let cancelled = false
    let stop: (() => void) | undefined
    const fail = (e: unknown) => {
      landmarkerRef.current = null
      setError(e instanceof Error ? e.message : String(e))
    }
    landmarkerRef.current ??= loadHandLandmarker()
    landmarkerRef.current.then(
      (landmarker) => {
        if (cancelled) return
        setReady(true)
        setError('')
        stop = runDetection(video, landmarker, preset, {
          frame: (result) => onFrameRef.current(result),
          pace: setPace,
          stopped: (e) => {
            fail(e)
            landmarker.close()
          },
        })
      },
      (e: unknown) => {
        if (!cancelled) fail(e)
      },
    )
    return () => {
      cancelled = true
      stop?.()
    }
  }, [videoRef, stream, preset])

  return { ready, pace, error }
}
