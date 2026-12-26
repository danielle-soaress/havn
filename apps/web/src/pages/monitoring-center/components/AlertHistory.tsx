import { useTranslation } from 'react-i18next'
import type { AlertEvent } from '@/domain/alerts/alerts.ts'
import { formatTimeWithSeconds } from '@/shared/lib/time.ts'

function AlertHistory({ events }: { events: AlertEvent[] }) {
  const { t } = useTranslation()
  return (
    <ol className="flex flex-col gap-2.5">
      {events.map((event, index) => (
        <li key={index} className="flex items-baseline justify-between gap-3">
          <span className="min-w-0">
            <span className="font-semibold">
              {t(`monitoringCenter.alert.events.${event.type}`)}
              {event.calledNumber && ` · ${event.calledNumber}`}
            </span>
            {event.userName && <span className="text-muted-foreground"> {t('monitoringCenter.alert.by', { name: event.userName })}</span>}
          </span>
          <time dateTime={event.at.toISOString()} className="shrink-0 text-xs text-muted-foreground tabular-nums">
            {formatTimeWithSeconds(event.at)}
          </time>
        </li>
      ))}
    </ol>
  )
}

export default AlertHistory
