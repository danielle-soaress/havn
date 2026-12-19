import type { Confirmation, Preset, TrackTrace } from '@havn/sfh-detector'
import type { HandLandmarker } from '@mediapipe/tasks-vision'
import { useEffect, useRef, useState } from 'react'
import { loadHandLandmarker, openCamera, runDetection } from '@/domain/detection/detection.ts'
import { drawOverlay } from '../lib/drawOverlay.ts'

const MARK_MS = 2000

const LOG_SIZE = 10

export type Status = 'idle' | 'loading' | 'running' | 'error'

export function useHandDetection() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const landmarkerRef = useRef<HandLandmarker | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const mountedRef = useRef(false)

  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState('')
  const [preset, setPresetState] = useState<Preset>('standard')
  const [trace, setTrace] = useState<readonly TrackTrace[]>([])
  const [log, setLog] = useState<Confirmation[]>([])

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      stopStream(streamRef.current)
      streamRef.current = null
      landmarkerRef.current?.close()
      landmarkerRef.current = null
    }
  }, [])

  useEffect(() => {
    const video = videoRef.current
    const landmarker = landmarkerRef.current
    if (status !== 'running' || !video || !landmarker) return

    let marks: Confirmation[] = []
    return runDetection(video, landmarker, preset, ({ t_ms, hands, confirmations, trace }) => {
      if (confirmations.length > 0) {
        marks = [...marks, ...confirmations]
        setLog((old) => [...confirmations, ...old].slice(0, LOG_SIZE))
      }
      marks = marks.filter((c) => t_ms - c.t_ms < MARK_MS)
      setTrace(trace)
      drawOverlay(canvasRef.current, video, hands, marks)
    })
  }, [status, preset])

  const start = async () => {
    const video = videoRef.current
    if (!video) return
    setStatus('loading')
    try {
      const landmarker = landmarkerRef.current ?? (await loadHandLandmarker())
      if (!mountedRef.current) {
        landmarker.close()
        return
      }
      landmarkerRef.current = landmarker

      const stream = await openCamera(video)
      if (!mountedRef.current) {
        stopStream(stream)
        return
      }
      streamRef.current = stream
      setStatus('running')
    } catch (e) {
      if (!mountedRef.current) return
      setError(e instanceof Error ? e.message : String(e))
      setStatus('error')
    }
  }

  const setPreset = (chosen: Preset) => {
    setPresetState(chosen)
    setLog([])
  }

  return { videoRef, canvasRef, status, error, preset, setPreset, trace, log, start }
}

function stopStream(stream: MediaStream | null) {
  stream?.getTracks().forEach((track) => track.stop())
}
