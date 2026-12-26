import { useTranslation } from 'react-i18next'
import type { Alert } from '@/domain/alerts/alerts.ts'
import AlertItem from './AlertItem.tsx'

export interface WaitingAlert {
  alert: Alert
  pointName: string
  place: string
}

function WaitingAlerts({
  sameLocation,
  others,
  onOpenAlert,
}: {
  sameLocation: WaitingAlert[]
  others: WaitingAlert[]
  onOpenAlert?: (alert: Alert) => void
}) {
  const { t } = useTranslation()
  const list = (items: WaitingAlert[]) => (
    <ul className="flex flex-col gap-3">
      {items.map(({ alert, pointName, place }) => (
        <AlertItem
          key={alert.id}
          alert={alert}
          pointName={pointName}
          place={place}
          variant="waiting"
          onOpen={onOpenAlert && (() => onOpenAlert(alert))}
        />
      ))}
    </ul>
  )

  return (
    <aside
      aria-label={t('monitoringCenter.alerts.title')}
      className="relative overflow-hidden rounded-[1.75rem] bg-card max-xl:p-5 xl:min-h-0"
    >
      <div className="flex flex-col gap-7 xl:absolute xl:inset-0 xl:overflow-y-auto xl:px-5 xl:py-7 xl:[scrollbar-color:color-mix(in_oklch,var(--foreground)_32%,transparent)_transparent] xl:[scrollbar-width:thin]">
        {sameLocation.length > 0 && (
          <section className="flex flex-col gap-3">
            <h2 className="px-2 text-base leading-5 font-bold">{t('monitoringCenter.alerts.sameLocation')}</h2>
            {list(sameLocation)}
          </section>
        )}
        <section className="flex flex-col gap-3">
          <h2 className="flex justify-between px-2 text-base leading-5 font-bold">
            {t('monitoringCenter.alerts.waiting')}
            {others.length > 0 && <span className="text-destructive">{others.length}</span>}
          </h2>
          {others.length > 0 ? (
            list(others)
          ) : (
            <p className="px-2 text-sm text-muted-foreground">{t('monitoringCenter.alerts.noneWaiting')}</p>
          )}
        </section>
      </div>
    </aside>
  )
}

export default WaitingAlerts
