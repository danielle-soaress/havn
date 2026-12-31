import { useState } from 'react'
import type { Alert } from '@/domain/alerts/alerts.ts'
import { locationsInUnit } from '@/domain/points/points-service.ts'
import type { Location, Point, Unit } from '@/domain/points/points.ts'
import type { AlertLimits } from '@/domain/settings/settings.ts'
import PageHeader from '@/shared/components/PageHeader.tsx'
import NoConnectionNotice from '../../components/NoConnectionNotice.tsx'
import AlertsPanel from './components/AlertsPanel.tsx'
import PointsPanel from './components/PointsPanel.tsx'
import UnitSelect from '../../components/UnitSelect.tsx'

function CentralSection({
  title,
  units,
  locations,
  points,
  alerts,
  operatorId,
  connected,
  now,
  limits,
  addCameraHref,
  onOpenAlert,
}: {
  title: string
  units: Unit[]
  locations: Location[]
  points: Point[]
  alerts: Alert[]
  operatorId: string
  connected: boolean
  now: Date
  limits: AlertLimits
  addCameraHref?: string
  onOpenAlert: (alert: Alert) => void
}) {
  const [unitId, setUnitId] = useState<string | null>(null)

  return (
    <>
      <PageHeader title={title}>
        {!connected && <NoConnectionNotice />}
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
          addCameraHref={addCameraHref}
        />
        <AlertsPanel
          className="max-xl:order-first"
          alerts={alerts}
          operatorId={operatorId}
          units={units}
          locations={locations}
          points={points}
          limits={limits}
          onOpenAlert={onOpenAlert}
        />
      </div>
    </>
  )
}

export default CentralSection
