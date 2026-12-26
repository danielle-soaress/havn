import { BellIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import { formatAgo, formatTime } from '@/shared/lib/time.ts'
import { cn } from '@/shared/lib/utils.ts'
import type { EmergencyNotice } from '../hooks/useAlerts.ts'
import { useNow } from '../hooks/useNow.ts'
import NoticeDialog from './NoticeDialog.tsx'

function AlertArrivalDialog({
  notice: { type, alert },
  pointName,
  place,
  onView,
}: {
  notice: EmergencyNotice
  pointName: string
  place: string
  onView: () => void
}) {
  const { t } = useTranslation()
  const now = useNow()
  const arrived = type === 'new'
  const since = arrived ? alert.createdAt : alert.waitingSince

  return (
    <NoticeDialog
      tone="emergency"
      icon={BellIcon}
      title={t(`monitoringCenter.notices.${type}`)}
      action={t('monitoringCenter.viewAlert')}
      onAction={onView}
    >
      <div className="mt-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-[1.25rem] bg-muted px-6 py-5 text-left">
        <span>
          <span className="block text-lg leading-snug font-bold">{pointName}</span>
          <span className="mt-0.5 block text-base font-semibold">{place}</span>
        </span>
        <time
          dateTime={since.toISOString()}
          className={cn(
            'leading-tight font-bold tracking-[-0.03em] whitespace-nowrap',
            arrived ? 'text-[3.25rem]' : 'text-4xl',
          )}
        >
          {arrived ? formatTime(since) : formatAgo(since, now)}
        </time>
      </div>
    </NoticeDialog>
  )
}

export default AlertArrivalDialog
