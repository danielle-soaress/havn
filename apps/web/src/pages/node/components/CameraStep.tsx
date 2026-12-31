import { useEffect, useEffectEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { pointUsingCamera } from '@/domain/device/device-service.ts'
import type { CredentialFailure } from '@/domain/device/device.ts'
import { rules } from '@/domain/rules.ts'
import Button from '@/shared/components/Button.tsx'
import OptionCard from '@/shared/components/OptionCard.tsx'
import { useCamera } from '../hooks/useCamera.ts'
import CameraStage from './CameraStage.tsx'
import SetupStep from './SetupStep.tsx'

function CameraStep({
  step,
  pointId,
  pointName,
  text,
  cameraId,
  onBack,
  onConfirm,
}: {
  step?: number
  pointId: string
  pointName: string
  text: string
  cameraId?: string
  onBack: () => void
  onConfirm: (cameraId: string) => Promise<CredentialFailure | null>
}) {
  const { t } = useTranslation()
  const camera = useCamera()
  const [connecting, setConnecting] = useState(false)
  const [failure, setFailure] = useState<CredentialFailure | null>(null)

  const start = useEffectEvent(() => void camera.open(cameraId))
  useEffect(() => start(), [])

  const confirm = async () => {
    setConnecting(true)
    setFailure(null)
    setFailure(await onConfirm(camera.cameraId))
    setConnecting(false)
  }

  return (
    <SetupStep
      step={step}
      wide
      title={pointName}
      text={text}
      back={
        <Button variant="ghost" size="sm" onClick={onBack} disabled={connecting}>
          {t('node.connect.back')}
        </Button>
      }
      action={
        <Button size="sm" onClick={() => void confirm()} disabled={camera.status !== 'on' || connecting}>
          {t(connecting ? 'node.connect.connecting' : 'node.connect.looksGood')}
        </Button>
      }
    >
      <div className="grid gap-7 md:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <CameraStage
          videoRef={camera.videoRef}
          mirrored={camera.mirrored}
          status={camera.status}
          error={camera.error}
          onStart={() => void camera.open(cameraId)}
        />
        <div className="flex min-w-0 flex-col gap-6">
          <fieldset className="flex min-w-0 flex-col gap-2">
            <legend className="mb-3">{t('node.connect.whichCamera')}</legend>
            {camera.cameras.map(({ deviceId, label }, index) => {
              const usedBy = pointUsingCamera(deviceId, pointId)
              return (
                <OptionCard
                  key={deviceId}
                  name="camera"
                  title={label || t('node.camera.numbered', { number: index + 1 })}
                  text={usedBy ? t('node.connect.usedBy', { name: usedBy.name }) : ''}
                  checked={deviceId === camera.cameraId}
                  onSelect={() => void camera.open(deviceId)}
                />
              )
            })}
          </fieldset>
          <div className="mt-auto">
            <p className="text-base leading-snug font-semibold">{t('node.connect.canYouSee')}</p>
            <p role="status" className={failure ? 'mt-1 min-h-10 text-destructive' : 'mt-1 min-h-10 text-muted-foreground'}>
              {t(failure ? `node.connect.failures.${failure}` : 'node.connect.staysHere', {
                hours: rules.credential.validHours,
              })}
            </p>
          </div>
        </div>
      </div>
    </SetupStep>
  )
}

export default CameraStep
