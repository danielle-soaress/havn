import { BuildingsIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { OpenAlert } from '@/domain/alerts/alerts.ts'
import { countOnline, locationsInUnit, pointsInLocations, unitTree } from '@/domain/points/points-service.ts'
import type { Location, Point, Unit } from '@/domain/points/points.ts'
import PageHeader from '@/shared/components/PageHeader.tsx'
import SelectMenu from '@/shared/components/SelectMenu.tsx'
import AlertsPanel from './AlertsPanel.tsx'
import PointsPanel from './PointsPanel.tsx'

const ALL = 'all'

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
  const { t } = useTranslation()
  const [unitId, setUnitId] = useState(ALL)

  const onlineIn = (id: string | null) => {
    const some = pointsInLocations(points, locationsInUnit(locations, units, id))
    return t('monitoringCenter.onlineOfTotal', { online: countOnline(some), total: some.length })
  }
  const unitOptions = [
    { value: ALL, label: t('monitoringCenter.points.allUnits'), detail: onlineIn(null) },
    ...unitTree(units).map((unit) => ({
      value: unit.id,
      label: unit.name,
      detail: onlineIn(unit.id),
      depth: unit.depth,
    })),
  ]

  return (
    <>
      <PageHeader title={title}>
        <SelectMenu label={t('monitoringCenter.points.unit')} icon={BuildingsIcon} options={unitOptions} value={unitId} onChange={setUnitId} />
      </PageHeader>
      <div className="grid min-h-0 flex-1 gap-4 xl:grid-cols-[minmax(0,1fr)_20.25rem] xl:grid-rows-[minmax(0,1fr)]">
        <PointsPanel
          key={unitId}
          units={units}
          locations={locationsInUnit(locations, units, unitId === ALL ? null : unitId)}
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
