import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { PointStatus } from '@/domain/alerts/alerts.ts'
import { cn } from '@/shared/lib/utils.ts'
import StatusIcon from './StatusIcon.tsx'

function PointItem({
  name,
  status,
  offlineFor,
  action,
}: {
  name: string
  status: PointStatus
  offlineFor?: string
  action?: ReactNode
}) {
  const { t } = useTranslation()
  const label = t(`monitoringCenter.status.${status}`)

  return (
    <li className="flex min-w-0 flex-col items-center gap-2 text-center">
      <StatusIcon status={status} size="lg" offlineFor={offlineFor} />
      <span
        className={cn(
          'line-clamp-2 max-w-full text-sm leading-4.5 font-semibold text-balance',
          (status === 'offline' || status === 'unknown') && 'text-muted-foreground',
        )}
      >
        {name}
        <span className="sr-only">
          , {offlineFor ? t('monitoringCenter.points.statusFor', { status: label, duration: offlineFor }) : label}
        </span>
      </span>
      {action}
    </li>
  )
}

export default PointItem
