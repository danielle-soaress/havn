import { CheckCircleIcon, InfoIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import { hasConnectedWith, isConnected } from '@/domain/points/points-service.ts'
import type { Credential, NewPoint, Point } from '@/domain/points/points.ts'
import { rules } from '@/domain/rules.ts'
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
  credentials: Credential[] | null
  onClose: () => void
}) {
  const { t } = useTranslation()
  const rows = points.map((point) => {
    const credential = credentials?.find(({ pointId }) => pointId === point.id)
    return {
      ...point,
      code: credential?.code ?? '',
      connected: credential ? hasConnectedWith(credential, point) : isConnected(point.connection),
    }
  })
  const allConnected = rows.every(({ connected }) => connected)

  return (
    <div className="flex flex-col gap-6">
      <ul className="flex flex-col gap-2">
        {rows.map(({ id, name, code, connected }) => (
          <CredentialCard key={id} name={name} code={code} connected={connected} />
        ))}
      </ul>
      <div role="status">
        <Notice icon={allConnected ? CheckCircleIcon : InfoIcon} tone={allConnected ? 'brand' : 'neutral'}>
          {t(allConnected ? 'monitoringCenter.points.connect.keepOpen' : 'monitoringCenter.points.connect.secret', {
            hours: rules.credential.validHours,
          })}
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
