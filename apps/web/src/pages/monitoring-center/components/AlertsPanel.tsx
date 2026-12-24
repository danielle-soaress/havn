import { isLate, sortOpenAlerts, type OpenAlert } from '@/domain/alerts/alerts.ts'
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
  className,
}: {
  alerts: OpenAlert[]
  closedCount: number
  units: Unit[]
  locations: Location[]
  points: Point[]
  className?: string
}) {
  const items = sortOpenAlerts(alerts).map((alert) => {
    const point = points.find(({ id }) => id === alert.pointId)
    const location = locations.find(({ id }) => id === point?.locationId)
    const unit = units.find(({ id }) => id === location?.unitId)
    return { alert, pointName: point?.name ?? '', place: [location?.name, unit?.name].filter(Boolean).join(' · ') }
  })

  return (
    <Panel title="Alertas" className={className}>
      {items.length > 0 ? (
        <div className="no-scrollbar relative -mx-2 flex min-h-0 flex-1 flex-col gap-3 xl:overflow-y-auto">
          {items.map(({ alert, pointName, place }) => (
            <AlertCard
              key={alert.id}
              pointName={pointName}
              place={place}
              status={alert.status}
              late={isLate(alert)}
              receivedAt={alert.createdAt}
            />
          ))}
        </div>
      ) : (
        <p className="flex-1 py-10 text-center text-sm text-muted-foreground">Nenhum alerta aberto.</p>
      )}
      <div className="-mx-2 -mb-2 shrink-0">
        <ListLink href="#alerts" label="Encerrados" count={closedCount} />
      </div>
    </Panel>
  )
}

export default AlertsPanel
