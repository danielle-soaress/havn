import { useTranslation } from 'react-i18next'
import { historyOf } from '@/domain/alerts/alerts-service.ts'
import type { AlertEvent } from '@/domain/alerts/alerts.ts'
import { formatTimeWithSeconds } from '@/shared/lib/time.ts'
import EventList from './EventList.tsx'

function AlertHistory({ events }: { events: AlertEvent[] }) {
  const { t } = useTranslation()
  return (
    <section className="flex flex-col gap-3.5">
      <h2 className="text-base leading-5 font-bold">{t('monitoringCenter.alert.history')}</h2>
      <EventList
        items={historyOf(events).map((event, index) => ({
          id: `${index}`,
          at: event.at,
          time: formatTimeWithSeconds(event.at),
          text: t(`monitoringCenter.alert.events.${event.type}`, {
            name: event.userName ?? t('monitoringCenter.someone'),
            number: event.calledNumber,
            count: event.count,
          }),
        }))}
      />
    </section>
  )
}

export default AlertHistory
