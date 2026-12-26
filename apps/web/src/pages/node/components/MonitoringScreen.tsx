import { CornersOutIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/ui/button.tsx'
import { cn } from '@/shared/lib/utils.ts'
import { DEFAULT_PRESET } from '../config.ts'
import { useCamera } from '../hooks/useCamera.ts'
import { useDetection } from '../hooks/useDetection.ts'
import { usePauses } from '../hooks/usePauses.ts'
import { useWakeLock } from '../hooks/useWakeLock.ts'
import CameraPicker from './CameraPicker.tsx'
import CameraStage from './CameraStage.tsx'


function MonitoringScreen() {
  const { t } = useTranslation()
  const camera = useCamera()
  const on = camera.status === 'on'
  const detection = useDetection(camera.videoRef, camera.stream, DEFAULT_PRESET, () => {

  })
  useWakeLock(on)
  usePauses(on)

  const watching = on && detection.ready && !detection.error
  const status = detection.error
    ? t('node.status.error')
    : watching
      ? t('node.status.watching')
      : on
        ? t('node.status.starting')
        : t('node.status.off')

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 px-6 py-6">
      <CameraStage
        videoRef={camera.videoRef}
        mirrored={camera.mirrored}
        status={camera.status}
        error={camera.error}
        onStart={() => void camera.open()}
      />

      <div className="flex flex-wrap items-center gap-3">
        <p className="mr-auto inline-flex items-center gap-2 text-sm text-muted-foreground" role="status">
          <span className={cn('size-2 rounded-full', watching ? 'bg-success' : 'bg-muted-foreground/50')} />
          {status}
        </p>
        <CameraPicker
          cameras={camera.cameras}
          cameraId={camera.cameraId}
          disabled={camera.status === 'opening'}
          onChange={(id) => void camera.open(id)}
        />
        {document.fullscreenEnabled && (
          <Button variant="outline" onClick={() => void document.documentElement.requestFullscreen()}>
            <CornersOutIcon data-icon="inline-start" />
            {t('node.fullScreen')}
          </Button>
        )}
      </div>
    </main>
  )
}

export default MonitoringScreen
