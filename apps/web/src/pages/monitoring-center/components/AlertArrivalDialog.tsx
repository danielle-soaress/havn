import { BellIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import Card from '@/shared/components/Card.tsx'
import NoticeDialog from '@/shared/components/NoticeDialog.tsx'
import { formatAgo, formatTime } from '@/shared/lib/time.ts'
import { cn } from '@/shared/lib/utils.ts'
import type { EmergencyNotice } from '../lib/alertNotices.ts'
import { useNow } from '../hooks/useNow.ts'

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
      tone="danger"
      icon={BellIcon}
      title={t(`monitoringCenter.notices.${type}`)}
      action={t('monitoringCenter.viewAlert')}
      onAction={onView}
    >
      <Card level="tile" className="mt-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-left">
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
      </Card>
    </NoticeDialog>
  )
}

export default AlertArrivalDialog
