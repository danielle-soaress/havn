import { useTranslation } from 'react-i18next'
import type { AlertStatus } from '@/domain/alerts/alerts.ts'
import { cn } from '@/shared/lib/utils.ts'

const backgrounds: Record<AlertStatus, string> = {
  new: 'bg-destructive',
  acknowledged: 'bg-success',
  pending_close: 'bg-pending',
  ended: 'bg-muted-foreground',
  dismissed: 'bg-muted-foreground',
}

function StatusBadge({ status }: { status: AlertStatus }) {
  const { t } = useTranslation()
  return (
    <span
      className={cn(
        'inline-flex h-6 shrink-0 items-center rounded-full px-2.5 text-xs font-bold whitespace-nowrap text-brand-ground',
        backgrounds[status],
      )}
    >
      {t(`monitoringCenter.alerts.${status}`)}
    </span>
  )
}

export default StatusBadge
