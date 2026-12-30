import type { TFunction } from 'i18next'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { listCameras, openCamera, stopStream, type Camera } from '@/domain/detection/camera.ts'

const SAVED_CAMERA = 'havn.node.camera'

export type CameraStatus = 'off' | 'opening' | 'on' | 'error'

export function useCamera(onlyCameraId?: string) {
  const { t } = useTranslation()
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const mountedRef = useRef(false)
  const attemptRef = useRef(0)

  const [status, setStatus] = useState<CameraStatus>('off')
  const [error, setError] = useState('')
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [cameras, setCameras] = useState<Camera[]>([])
  const [cameraId, setCameraId] = useState('')
  const [mirrored, setMirrored] = useState(true)

  useEffect(() => {
    mountedRef.current = true
    const refresh = () => {
      listCameras().then((list) => mountedRef.current && setCameras(list), () => {})
    }
    navigator.mediaDevices?.addEventListener('devicechange', refresh)
    return () => {
      mountedRef.current = false
      attemptRef.current += 1
      navigator.mediaDevices?.removeEventListener('devicechange', refresh)
      stopStream(streamRef.current)
      streamRef.current = null
    }
  }, [])

  const open = async (deviceId?: string) => {
    const video = videoRef.current
    if (!video) return
    if (!navigator.mediaDevices?.getUserMedia) {
      setError(t('node.camera.errors.unsupported'))
      setStatus('error')
      return
    }

    // Some devices cannot open two cameras at once.
    stopStream(streamRef.current)
    streamRef.current = null
    setStream(null)
    setStatus('opening')
    attemptRef.current += 1
    const attempt = attemptRef.current
    const isWanted = () => attempt === attemptRef.current
    try {
      const wantedId = onlyCameraId ?? deviceId ?? localStorage.getItem(SAVED_CAMERA) ?? undefined
      const opened = await openCamera(video, wantedId, { exact: onlyCameraId !== undefined, isWanted })
      if (!opened) return
      if (!isWanted()) return stopStream(opened.stream)
      streamRef.current = opened.stream
      if (!onlyCameraId) localStorage.setItem(SAVED_CAMERA, opened.deviceId)
      opened.stream.getVideoTracks()[0]?.addEventListener('ended', () => {
        if (streamRef.current !== opened.stream) return
        streamRef.current = null
        setStream(null)
        setError(t('node.camera.errors.notFound'))
        setStatus('error')
      })
      setStream(opened.stream)
      setCameraId(opened.deviceId)
      setMirrored(opened.mirrored)
      setStatus('on')
      setCameras(await listCameras())
    } catch (e) {
      if (!isWanted()) return
      setError(cameraError(e, t))
      setStatus('error')
    }
  }

  return { videoRef, status, error, stream, cameras, cameraId, mirrored, open }
}

function cameraError(e: unknown, t: TFunction): string {
  if (e instanceof DOMException) {
    if (e.name === 'NotAllowedError') return t('node.camera.errors.denied')
    if (e.name === 'NotFoundError' || e.name === 'OverconstrainedError') return t('node.camera.errors.notFound')
    if (e.name === 'NotReadableError') return t('node.camera.errors.inUse')
  }
  return e instanceof Error ? e.message : String(e)
}
