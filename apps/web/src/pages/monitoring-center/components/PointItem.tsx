import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { Interruption, PointStatus } from '@/domain/alerts/alerts.ts'
import { cn } from '@/shared/lib/utils.ts'
import InterruptionMark from './InterruptionMark.tsx'
import StatusIcon from './StatusIcon.tsx'

function PointItem({
  name,
  status,
  interruption,
  offlineFor,
  action,
}: {
  name: string
  status: PointStatus
  interruption?: Interruption
  offlineFor?: string
  action?: ReactNode
}) {
  const { t } = useTranslation()
  const describe = (state: PointStatus) => {
    const label = t(`monitoringCenter.status.${state}`)
    return state === 'offline' && offlineFor
      ? t('monitoringCenter.points.statusFor', { status: label, duration: offlineFor })
      : label
  }

  return (
    <li className="flex min-w-0 flex-col items-center gap-2 text-center">
      <span className="relative">
        <StatusIcon status={status} size="lg" offlineFor={offlineFor} />
        {interruption && <InterruptionMark interruption={interruption} />}
      </span>
      <span
        className={cn(
          'line-clamp-2 max-w-full text-sm leading-4.5 font-semibold text-balance',
          (status === 'offline' || status === 'unknown') && 'text-muted-foreground',
        )}
      >
        {name}
        <span className="sr-only">
          , {[status, interruption].filter((state) => state !== undefined).map(describe).join(', ')}
        </span>
      </span>
      {action}
    </li>
  )
}

export default PointItem
