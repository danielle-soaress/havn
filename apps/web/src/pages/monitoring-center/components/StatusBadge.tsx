import { useTranslation } from 'react-i18next'
import type { OpenAlertStatus } from '@/domain/alerts/alerts.ts'
import { cn } from '@/shared/lib/utils.ts'

function StatusBadge({ status }: { status: OpenAlertStatus }) {
  const { t } = useTranslation()
  return (
    <span
      className={cn(
        'inline-flex h-6 shrink-0 items-center rounded-full px-2.5 text-xs font-bold whitespace-nowrap text-brand-ground',
        status === 'new' ? 'bg-destructive' : 'bg-success',
      )}
    >
      {t(`monitoringCenter.status.${status}`)}
    </span>
  )
}

export default StatusBadge
