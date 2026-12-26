import type { TFunction } from 'i18next'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { listCameras, openCamera, stopStream, type Camera } from '@/domain/detection/camera.ts'

const SAVED_CAMERA = 'havn.node.camera'

export type CameraStatus = 'off' | 'opening' | 'on' | 'error'

export function useCamera() {
  const { t } = useTranslation()
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const mountedRef = useRef(false)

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
    try {
      const opened = await openCamera(video, deviceId ?? localStorage.getItem(SAVED_CAMERA) ?? undefined)
      if (!mountedRef.current) {
        stopStream(opened.stream)
        return
      }
      streamRef.current = opened.stream
      localStorage.setItem(SAVED_CAMERA, opened.deviceId)
      setStream(opened.stream)
      setCameraId(opened.deviceId)
      setMirrored(opened.mirrored)
      setStatus('on')
      setCameras(await listCameras())
    } catch (e) {
      if (!mountedRef.current) return
      setError(cameraError(e, t))
      setStatus('error')
    }
  }

  return { videoRef, status, error, stream, cameras, cameraId, mirrored, open }
}

function cameraError(e: unknown, t: TFunction): string {
  if (e instanceof DOMException) {
    if (e.name === 'NotAllowedError') return t('node.camera.errors.denied')
    if (e.name === 'NotFoundError') return t('node.camera.errors.notFound')
    if (e.name === 'NotReadableError') return t('node.camera.errors.inUse')
  }
  return e instanceof Error ? e.message : String(e)
}
