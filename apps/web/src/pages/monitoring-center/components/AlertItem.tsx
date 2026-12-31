import { ClockIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import { isLate } from '@/domain/alerts/alerts-service.ts'
import type { Alert, AlertStatus } from '@/domain/alerts/alerts.ts'
import type { AlertLimits } from '@/domain/settings/settings.ts'
import { formatTime } from '@/shared/lib/time.ts'
import { cn } from '@/shared/lib/utils.ts'
import StatusIcon from './StatusIcon.tsx'

const textColors: Record<AlertStatus, string> = {
  new: 'text-destructive',
  acknowledged: 'text-success',
  pending_close: 'text-pending',
  ended: 'text-muted-foreground',
  dismissed: 'text-muted-foreground',
}

function AlertItem({
  alert,
  pointName,
  place,
  limits,
  mine = false,
  waited,
  selected = false,
  variant,
  onOpen,
}: {
  alert: Alert
  pointName: string
  place: string
  limits: AlertLimits
  mine?: boolean
  waited?: string
  selected?: boolean
  variant: 'timeline' | 'waiting'
  onOpen?: () => void
}) {
  const { t } = useTranslation()
  const { status, createdAt } = alert
  const late = status === 'new' && isLate(alert, limits)
  const closed = status === 'ended' || status === 'dismissed'
  const card = variant === 'waiting' && onOpen
  const label = late ? 'late' : mine ? 'mine' : status

  return (
    <li
      className={cn(
        'group/item relative flex shrink-0 items-start gap-3.5',
        variant === 'timeline' && 'px-2 pb-8',
        variant === 'waiting' && (card ? 'rounded-tile bg-muted py-4.5 pr-4.5 pl-4' : 'px-2 pt-2 pb-3'),
        selected && 'bg-[color-mix(in_oklab,var(--card),var(--foreground)_18%)]',
      )}
    >
      {variant === 'timeline' && (
        <span
          aria-hidden
          className="absolute top-11.5 bottom-1.5 left-6.75 w-0.5 rounded-full bg-foreground/16 group-last/item:hidden"
        />
      )}
      <StatusIcon status={status} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h3 className={cn('truncate text-base leading-5 font-bold', closed && 'text-muted-foreground')}>
          {onOpen ? (
            <button
              type="button"
              onClick={onOpen}
              aria-current={selected || undefined}
              className={cn(
                'max-w-full truncate text-left align-top outline-none after:absolute after:cursor-pointer after:rounded-tile hover:after:bg-foreground/4 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset',
                card ? 'after:inset-0' : 'after:inset-x-0 after:-top-2 after:bottom-4',
              )}
            >
              {pointName}
            </button>
          ) : (
            pointName
          )}
        </h3>
        <p className="truncate text-sm leading-5 text-muted-foreground">{place}</p>
        <p className={cn('mt-1 flex items-center justify-between gap-3 text-sm leading-none font-semibold', card && 'mt-2')}>
          <span className={cn('inline-flex items-center gap-1.5', textColors[status])}>
            {late && <ClockIcon aria-hidden className="size-icon-sm" />}
            {t(`monitoringCenter.alerts.${label}`)}
          </span>
          <time dateTime={createdAt.toISOString()} className={cn('tabular-nums', closed && 'text-muted-foreground')}>
            {waited ?? formatTime(createdAt)}
          </time>
        </p>
      </div>
    </li>
  )
}

export default AlertItem
