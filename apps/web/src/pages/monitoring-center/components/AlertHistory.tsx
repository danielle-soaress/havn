import type { AlertEvent, AlertEventType } from '@/domain/alerts/alerts.ts'
import { formatTimeWithSeconds } from '@/shared/lib/time.ts'

const eventLabels: Record<AlertEventType, string> = {
  signal_confirmed: 'Sinal confirmado',
  signal_repeated: 'Sinal repetido',
  acknowledged: 'Alerta assumido',
  snapshots_viewed: 'Imagens vistas',
  police_called: 'Emergência acionada',
}

function AlertHistory({ events }: { events: AlertEvent[] }) {
  return (
    <ol className="flex flex-col gap-2.5">
      {events.map((event, index) => (
        <li key={index} className="flex items-baseline justify-between gap-3">
          <span className="min-w-0">
            <span className="font-semibold">
              {eventLabels[event.type]}
              {event.calledNumber && ` · ${event.calledNumber}`}
            </span>
            {event.userName && <span className="text-muted-foreground"> por {event.userName}</span>}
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
