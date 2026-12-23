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
  if (cameras.length < 2) return null

  return (
    <Select label="Câmera" value={cameraId} disabled={disabled} onChange={onChange}>
      {cameras.map((camera) => (
        <option key={camera.deviceId} value={camera.deviceId}>
          {camera.label}
        </option>
      ))}
    </Select>
  )
}

export default CameraPicker
