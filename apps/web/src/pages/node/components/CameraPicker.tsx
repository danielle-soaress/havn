import { useTranslation } from 'react-i18next'
import type { Camera } from '@/domain/detection/camera.ts'
import { Select } from '@/shared/components/Select.tsx'

function CameraPicker({
  cameras,
  cameraId,
  disabled,
  onChange,
}: {
  cameras: Camera[]
  cameraId: string
  disabled?: boolean
  onChange: (deviceId: string) => void
}) {
  const { t } = useTranslation()
  if (cameras.length < 2) return null

  return (
    <Select label={t('node.camera.label')} value={cameraId} disabled={disabled} onChange={onChange}>
      {cameras.map((camera, index) => (
        <option key={camera.deviceId} value={camera.deviceId}>
          {camera.label || t('node.camera.numbered', { number: index + 1 })}
        </option>
      ))}
    </Select>
  )
}

export default CameraPicker
