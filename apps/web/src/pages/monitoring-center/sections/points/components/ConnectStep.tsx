import { CheckCircleIcon, InfoIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import { isConnected } from '@/domain/points/points-service.ts'
import type { Credential, NewPoint, Point } from '@/domain/points/points.ts'
import Button from '@/shared/components/Button.tsx'
import { DialogActions } from '@/shared/components/Dialog.tsx'
import Notice from '@/shared/components/Notice.tsx'
import CredentialCard from './CredentialCard.tsx'

function ConnectStep({
  points,
  credentials,
  onClose,
}: {
  points: (NewPoint & Partial<Point>)[]
  credentials: Credential[]
  onClose: () => void
}) {
  const { t } = useTranslation()
  const allConnected = points.every(({ connection }) => isConnected(connection))

  return (
    <div className="flex flex-col gap-6">
      <ul className="flex flex-col gap-2">
        {points.map((point) => (
          <CredentialCard
            key={point.id}
            name={point.name}
            code={credentials.find(({ pointId }) => pointId === point.id)?.code ?? ''}
            connected={isConnected(point.connection)}
          />
        ))}
      </ul>
      <div role="status">
        <Notice icon={allConnected ? CheckCircleIcon : InfoIcon} tone={allConnected ? 'brand' : 'neutral'}>
          {t(allConnected ? 'monitoringCenter.points.connect.keepOpen' : 'monitoringCenter.points.connect.secret')}
        </Notice>
      </div>
      <DialogActions>
        <Button variant={allConnected ? 'primary' : 'soft'} size="sm" onClick={onClose}>
          {t(allConnected ? 'monitoringCenter.points.connect.done' : 'monitoringCenter.points.connect.later')}
        </Button>
      </DialogActions>
    </div>
  )
}

export default ConnectStep
