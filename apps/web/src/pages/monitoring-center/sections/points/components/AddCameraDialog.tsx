import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { addPoints, isConnected } from '@/domain/points/points-service.ts'
import type {
  Credential,
  LocationType,
  LocationWithPoints,
  NewLocation,
  NewPoint,
  Point,
  PointsData,
} from '@/domain/points/points.ts'
import Dialog from '@/shared/components/Dialog.tsx'
import StepProgress from '@/shared/components/StepProgress.tsx'
import TextLink from '@/shared/components/TextLink.tsx'
import { links } from '@/shared/lib/links.ts'
import CamerasStep from './CamerasStep.tsx'
import ConfirmPinStep from './ConfirmPinStep.tsx'
import ConnectStep from './ConnectStep.tsx'
import PlaceStep from './PlaceStep.tsx'

const STEPS = 3

export type AddCameraStart =
  | { step: 'place'; type?: LocationType }
  | { step: 'cameras'; location: LocationWithPoints }
  | { step: 'connect'; points: Point[] }

function AddCameraDialog({
  start,
  data,
  onAdded,
  onClose,
}: {
  start: AddCameraStart
  data: PointsData
  onAdded: () => void
  onClose: () => void
}) {
  const { t } = useTranslation()
  const [step, setStep] = useState(start.step)
  const [place, setPlace] = useState<NewLocation>({
    name: '',
    type: (start.step === 'place' && start.type) || 'vehicle',
    unitId: null,
    address: '',
  })
  const [cameraNames, setCameraNames] = useState<string[]>([])
  const [added, setAdded] = useState<NewPoint[]>(start.step === 'connect' ? start.points : [])
  const [credentials, setCredentials] = useState<Credential[] | null>(null)

  const existing = start.step === 'cameras' ? start.location : null
  const points = added.map((point) => ({ ...point, ...data.points.find(({ id }) => id === point.id) }))
  const replacesDevice = start.step === 'connect' && start.points.some(({ lastSeenAt }) => lastSeenAt)
  const cameBack = start.step === 'connect' && !credentials && points.every(({ connection }) => isConnected(connection))

  async function save(names: string[]) {
    const result = await addPoints(existing ?? place, names)
    if (typeof result === 'string') return result
    setAdded(result)
    setStep('connect')
    onAdded()
    return null
  }

  const connectText = credentials ? (
    <Trans
      i18nKey="monitoringCenter.points.connect.text"
      components={{ page: <TextLink href={links.node} target="_blank" tone="brand" /> }}
    />
  ) : cameBack ? (
    t('monitoringCenter.points.connect.cameBack')
  ) : (
    t(replacesDevice ? 'monitoringCenter.points.connect.replaceText' : 'monitoringCenter.points.connect.pinText')
  )
  const steps = {
    place: { number: 1, title: t('monitoringCenter.points.add.place') },
    cameras: { number: 2, title: t('monitoringCenter.points.add.cameras') },
    connect: { number: 3, title: t('monitoringCenter.points.connect.title') },
  }

  return (
    <Dialog
      wide
      closesOutside={false}
      title={steps[step].title}
      description={step === 'connect' ? connectText : undefined}
      progress={start.step === 'connect' ? undefined : <StepProgress step={steps[step].number} total={STEPS} />}
      onClose={onClose}
    >
      {step === 'place' && (
        <PlaceStep
          place={place}
          units={data.units}
          locations={data.locations}
          onChange={setPlace}
          onContinue={() => setStep('cameras')}
          onCancel={onClose}
        />
      )}
      {step === 'cameras' && (
        <CamerasStep
          place={existing ?? place}
          existingNames={existing?.points.map(({ name }) => name) ?? []}
          names={cameraNames}
          onChange={setCameraNames}
          onSave={save}
          onBack={existing ? undefined : () => setStep('place')}
          onCancel={onClose}
        />
      )}
      {step === 'connect' && !credentials && !cameBack && (
        <ConfirmPinStep pointIds={added.map(({ id }) => id)} onCreated={setCredentials} onLater={onClose} />
      )}
      {step === 'connect' && (credentials || cameBack) && <ConnectStep points={points} credentials={credentials} onClose={onClose} />}
    </Dialog>
  )
}

export default AddCameraDialog
