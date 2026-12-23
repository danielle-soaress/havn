import type { Preset } from '@havn/sfh-detector'
import type { HandLandmarker } from '@mediapipe/tasks-vision'
import { useEffect, useRef, useState, type RefObject } from 'react'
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
    landmarkerRef.current ??= loadHandLandmarker()
    landmarkerRef.current.then(
      (landmarker) => {
        if (cancelled) return
        setReady(true)
        setError('')
        stop = runDetection(video, landmarker, preset, (result) => onFrameRef.current(result))
      },
      (e: unknown) => {
        if (cancelled) return
        landmarkerRef.current = null
        setError(e instanceof Error ? e.message : String(e))
      },
    )
    return () => {
      cancelled = true
      stop?.()
    }
  }, [videoRef, stream, preset])

  return { ready, error }
}
