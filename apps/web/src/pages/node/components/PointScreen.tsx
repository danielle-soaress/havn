import { use, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { changeCamera, openSavedPoint } from '@/domain/device/device-service.ts'
import CameraStep from './CameraStep.tsx'
import ConnectScreen from './ConnectScreen.tsx'
import MonitoringScreen from './MonitoringScreen.tsx'

function PointScreen() {
  const { t } = useTranslation()
  const [point, setPoint] = useState(use(openSavedPoint()))
  const [disconnected, setDisconnected] = useState(false)
  const [choosingCamera, setChoosingCamera] = useState(false)

  if (!point) return <ConnectScreen disconnected={disconnected} onConnected={setPoint} />

  if (choosingCamera) {
    return (
      <CameraStep
        pointId={point.id}
        pointName={point.name}
        text={t('node.camera.chooseAnother')}
        onBack={() => setChoosingCamera(false)}
        onConfirm={async (cameraId) => {
          setPoint(changeCamera(point, cameraId))
          setChoosingCamera(false)
          return null
        }}
      />
    )
  }

  return (
    <MonitoringScreen
      point={point}
      onChange={setPoint}
      onDisconnected={() => {
        setDisconnected(true)
        setPoint(null)
      }}
      onChooseCamera={() => setChoosingCamera(true)}
    />
  )
}

export default PointScreen
