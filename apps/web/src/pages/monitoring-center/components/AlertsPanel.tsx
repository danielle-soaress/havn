import { useTranslation } from 'react-i18next'
import { isLate, sortOpenAlerts } from '@/domain/alerts/alerts-service.ts'
import type { OpenAlert } from '@/domain/alerts/alerts.ts'
import { describePoint } from '@/domain/points/points-service.ts'
import type { Location, Point, Unit } from '@/domain/points/points.ts'
import ListLink from '@/shared/components/ListLink.tsx'
import Panel from '@/shared/components/Panel.tsx'
import AlertCard from './AlertCard.tsx'

function AlertsPanel({
  alerts,
  closedCount,
  units,
  locations,
  points,
  onOpenAlert,
  className,
}: {
  alerts: OpenAlert[]
  closedCount: number
  units: Unit[]
  locations: Location[]
  points: Point[]
  onOpenAlert: (id: string) => void
  className?: string
}) {
  const { t } = useTranslation()
  const items = sortOpenAlerts(alerts).map((alert) => ({
    alert,
    point: describePoint(alert.pointId, { points, locations, units }),
  }))

  return (
    <Panel title={t('monitoringCenter.alerts.title')} className={className}>
      {items.length > 0 ? (
        <div className="no-scrollbar relative -mx-2 flex min-h-0 flex-1 flex-col gap-3 xl:overflow-y-auto">
          {items.map(({ alert, point }) => (
            <AlertCard
              key={alert.id}
              pointName={point.name}
              place={point.place}
              status={alert.status}
              late={isLate(alert)}
              receivedAt={alert.createdAt}
              onOpen={() => onOpenAlert(alert.id)}
            />
          ))}
        </div>
      ) : (
        <p className="flex-1 py-10 text-center text-sm text-muted-foreground">{t('monitoringCenter.alerts.empty')}</p>
      )}
      <div className="-mx-2 -mb-2 shrink-0">
        <ListLink href="#alerts" label={t('monitoringCenter.alerts.closed')} count={closedCount} />
      </div>
    </Panel>
  )
}

export default AlertsPanel
