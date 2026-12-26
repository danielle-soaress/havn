import { useState } from 'react'
import type { OpenAlert } from '@/domain/alerts/alerts.ts'
import { locationsInUnit } from '@/domain/points/points-service.ts'
import type { Location, Point, Unit } from '@/domain/points/points.ts'
import PageHeader from '@/shared/components/PageHeader.tsx'
import AlertsPanel from './AlertsPanel.tsx'
import PointsPanel from './PointsPanel.tsx'
import UnitSelect from './UnitSelect.tsx'

function AlertsSection({
  title,
  units,
  locations,
  points,
  alerts,
  closedCount,
  now,
  onOpenAlert,
}: {
  title: string
  units: Unit[]
  locations: Location[]
  points: Point[]
  alerts: OpenAlert[]
  closedCount: number
  now: Date
  onOpenAlert: (id: string) => void
}) {
  const [unitId, setUnitId] = useState<string | null>(null)

  return (
    <>
      <PageHeader title={title}>
        <UnitSelect units={units} locations={locations} points={points} value={unitId} onChange={setUnitId} />
      </PageHeader>
      <div className="grid min-h-0 flex-1 gap-4 xl:grid-cols-[minmax(0,1fr)_20.25rem] xl:grid-rows-[minmax(0,1fr)]">
        <PointsPanel
          key={unitId}
          units={units}
          locations={locationsInUnit(locations, units, unitId)}
          points={points}
          alerts={alerts}
          now={now}
        />
        <AlertsPanel
          className="max-xl:order-first"
          alerts={alerts}
          closedCount={closedCount}
          units={units}
          locations={locations}
          points={points}
          onOpenAlert={onOpenAlert}
        />
      </div>
    </>
  )
}

export default AlertsSection
