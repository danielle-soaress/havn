import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CONNECTING_OPEN, connectDevice } from '@/domain/device/device-service.ts'
import type { CredentialFailure, CredentialPoint, SavedPoint } from '@/domain/device/device.ts'
import CameraStep from './CameraStep.tsx'
import CredentialStep from './CredentialStep.tsx'
import SetupStep from './SetupStep.tsx'

function ConnectScreen({ disconnected, onConnected }: { disconnected: boolean; onConnected: (point: SavedPoint) => void }) {
  const { t } = useTranslation()
  const [checked, setChecked] = useState<CredentialPoint | null>(null)
  const [failure, setFailure] = useState<CredentialFailure | null>(null)

  if (!CONNECTING_OPEN) return <SetupStep title={t('node.connect.title')} text={t('node.connect.comingSoon')} />
  if (!checked) return <CredentialStep disconnected={disconnected} failure={failure} onChecked={setChecked} />

  const confirm = async (cameraId: string) => {
    const result = await connectDevice(checked, cameraId)
    if (typeof result !== 'string') {
      onConnected(result)
      return null
    }
    if (result === 'unavailable') return result
    setFailure(result)
    setChecked(null)
    return null
  }

  return (
    <CameraStep
      step={2}
      pointId={checked.id}
      pointName={checked.name}
      text={checked.locationName}
      onBack={() => setChecked(null)}
      onConfirm={confirm}
    />
  )
}

export default ConnectScreen
