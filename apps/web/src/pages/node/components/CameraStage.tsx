import { VideoCameraIcon } from '@phosphor-icons/react'
import type { ReactNode, RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button.tsx'
import Card from '@/shared/components/Card.tsx'
import { cn } from '@/shared/lib/utils.ts'
import type { CameraStatus } from '../hooks/useCamera.ts'

function CameraStage({
  videoRef,
  canvasRef,
  mirrored,
  status,
  error,
  onStart,
  children,
}: {
  videoRef: RefObject<HTMLVideoElement | null>
  canvasRef?: RefObject<HTMLCanvasElement | null>
  mirrored: boolean
  status: CameraStatus
  error: string
  onStart: () => void
  children?: ReactNode
}) {
  const { t } = useTranslation()
  return (
    <Card flush className="relative aspect-video overflow-hidden">
      <div className={cn('absolute inset-0', mirrored && '-scale-x-100')}>
        <video ref={videoRef} playsInline muted className="size-full object-contain" />
        {canvasRef && <canvas ref={canvasRef} className="absolute inset-0 size-full object-contain" />}
      </div>

      {status !== 'on' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
          {status === 'error' && <p className="max-w-md text-sm text-destructive">{t('node.camera.error', { error })}</p>}
          <Button icon={VideoCameraIcon} onClick={onStart} disabled={status === 'opening'}>
            {status === 'opening'
              ? t('node.camera.opening')
              : status === 'error'
                ? t('node.camera.retry')
                : t('node.camera.start')}
          </Button>
        </div>
      )}

      {children}
    </Card>
  )
}

export default CameraStage
