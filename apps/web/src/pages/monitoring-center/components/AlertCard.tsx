import { ClockIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import type { OpenAlertStatus } from '@/domain/alerts/alerts.ts'
import { formatTime } from '@/shared/lib/time.ts'
import { cn } from '@/shared/lib/utils.ts'
import StatusIcon from './StatusIcon.tsx'

function AlertCard({
  pointName,
  place,
  status,
  late,
  receivedAt,
  onOpen,
}: {
  pointName: string
  place: string
  status: OpenAlertStatus
  late: boolean
  receivedAt: Date
  onOpen: () => void
}) {
  const { t } = useTranslation()
  const isNew = status === 'new'

  return (
    <article className="relative flex shrink-0 items-start gap-3.5 rounded-[1.25rem] bg-muted py-4.5 pr-4.5 pl-4">
      <StatusIcon status={status} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h3 className="line-clamp-2 text-base leading-5 font-bold">
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={onOpen}
            className="text-left outline-none after:absolute after:inset-0 after:cursor-pointer after:rounded-[1.25rem] hover:after:bg-foreground/4 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
          >
            {pointName}
          </button>
        </h3>
        <p className="line-clamp-2 text-sm leading-5 text-muted-foreground">{place}</p>
        <p className="mt-2 flex items-center justify-between text-sm leading-none font-semibold">
          <span className={cn('inline-flex items-center gap-1.5', isNew ? 'text-destructive' : 'text-success')}>
            {isNew && late && <ClockIcon aria-hidden className="size-3.5" />}
            {isNew ? (late ? t('monitoringCenter.alerts.late') : t('monitoringCenter.alerts.new')) : t('monitoringCenter.alerts.acknowledged')}
          </span>
          <time dateTime={receivedAt.toISOString()} className="font-semibold">
            {formatTime(receivedAt)}
          </time>
        </p>
      </div>
    </article>
  )
}

export default AlertCard
