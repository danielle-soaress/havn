import { gestureRules } from '@havn/sfh-detector'
import { useEffect, useEffectEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { SavedPoint } from '@/domain/device/device.ts'
import Button from '@/shared/components/Button.tsx'
import { formatTime } from '@/shared/lib/time.ts'
import { cn } from '@/shared/lib/utils.ts'
import { useCamera } from '../hooks/useCamera.ts'
import { useConnection } from '../hooks/useConnection.ts'
import { useDetection } from '../hooks/useDetection.ts'
import { usePauses } from '../hooks/usePauses.ts'
import { usePresence } from '../hooks/usePresence.ts'
import { useSignals } from '../hooks/useSignals.ts'
import { useWakeLock } from '../hooks/useWakeLock.ts'
import StatusLine from './StatusLine.tsx'

const REOPEN_CAMERA_MS = 10_000
const SHORTEST_PAUSE_MS = 60_000

function MonitoringScreen({
  point,
  onChange,
  onDisconnected,
  onChooseCamera,
}: {
  point: SavedPoint
  onChange: (point: SavedPoint) => void
  onDisconnected: () => void
  onChooseCamera: () => void
}) {
  const { t } = useTranslation()
  const camera = useCamera(point.cameraId)
  const on = camera.status === 'on'
  const confirmSignal = useSignals(point, camera.videoRef, on)
  const detection = useDetection(camera.videoRef, camera.stream, point.preset, ({ confirmations }) => {
    for (const { hand_box } of confirmations) confirmSignal(hand_box, point.preset, gestureRules.version)
  })
  const running = on && detection.ready && !detection.error
  const watching = running && detection.pace === 'enough'
  const connected = useConnection(point, { onChange, onDisconnected })
  usePresence(point.id, running, watching)
  useWakeLock(on)
  const lastPause = usePauses(on).find(({ from, to }) => to && to.getTime() - from.getTime() >= SHORTEST_PAUSE_MS)

  const openCamera = useEffectEvent(() => void camera.open())
  useEffect(() => openCamera(), [])
  useEffect(() => {
    if (camera.status !== 'error') return
    const timer = setTimeout(openCamera, REOPEN_CAMERA_MS)
    return () => clearTimeout(timer)
  }, [camera.status])

  const status = detection.error
    ? t('node.status.error')
    : watching
      ? t('node.status.watching')
      : camera.status === 'error'
        ? t('node.status.off')
        : running && detection.pace === 'too-slow'
          ? t('node.status.tooSlow')
          : t('node.status.starting')
  const message = !connected
    ? t('node.status.offline')
    : lastPause?.to
      ? t('node.status.paused', { from: formatTime(lastPause.from), to: formatTime(lastPause.to) })
      : undefined

  return (
    <main className="relative h-dvh overflow-hidden bg-background font-app">
      <video
        ref={camera.videoRef}
        playsInline
        muted
        className={cn('size-full object-cover', camera.mirrored && '-scale-x-100')}
      />
      {camera.status === 'error' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 bg-background p-6 text-center">
          <p className="max-w-md text-muted-foreground">{t('node.camera.error', { error: camera.error })}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button size="sm" onClick={() => void camera.open()}>
              {t('node.camera.retry')}
            </Button>
            <Button size="sm" variant="soft" onClick={onChooseCamera}>
              {t('node.camera.chooseAnother')}
            </Button>
          </div>
        </div>
      )}
      <StatusLine name={point.name} status={status} message={message} />
    </main>
  )
}

export default MonitoringScreen
