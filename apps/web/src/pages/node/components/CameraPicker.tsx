import { useTranslation } from 'react-i18next'
import type { Camera } from '@/domain/detection/camera.ts'
import { SelectField } from '@/shared/components/Field.tsx'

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
    <SelectField inline label={t('node.camera.label')} value={cameraId} disabled={disabled} onChange={(event) => onChange(event.target.value)}>
      {cameras.map((camera, index) => (
        <option key={camera.deviceId} value={camera.deviceId}>
          {camera.label || t('node.camera.numbered', { number: index + 1 })}
        </option>
      ))}
    </SelectField>
  )
}

export default CameraPicker
