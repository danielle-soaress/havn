import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { pointStatus } from '@/domain/alerts/alerts-service.ts'
import type { Alert } from '@/domain/alerts/alerts.ts'
import { groupByUnit, locationsInUnit, pointsInLocations } from '@/domain/points/points-service.ts'
import type { Point, PointsData } from '@/domain/points/points.ts'
import PageHeader from '@/shared/components/PageHeader.tsx'
import SearchFilter from '@/shared/components/filters/SearchFilter.tsx'
import ToggleFilter from '@/shared/components/filters/ToggleFilter.tsx'
import { formatElapsed } from '@/shared/lib/time.ts'
import NoConnectionNotice from '../../components/NoConnectionNotice.tsx'
import StatusIcon from '../../components/StatusIcon.tsx'
import PointItem from '../../components/PointItem.tsx'
import PointsLocationCard from './components/PointsLocationCard.tsx'
import PointsUnitGroup from './components/PointsUnitGroup.tsx'
import UnitSelect from '../../components/UnitSelect.tsx'

function PointsSection({
  data,
  alerts,
  connected,
  now,
}: {
  data: PointsData
  alerts: Alert[]
  connected: boolean
  now: Date
}) {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const [unitId, setUnitId] = useState<string | null>(null)
  const [offlineOnly, setOfflineOnly] = useState(false)

  const { units, locations, points } = data
  const isOffline = (point: Point) => pointStatus(point, alerts) === 'offline'
  const offlineCount = pointsInLocations(points, locationsInUnit(locations, units, unitId)).filter(isOffline).length
  const groups = groupByUnit(data, { unitId, query, only: offlineOnly ? isOffline : undefined })

  return (
    <>
      <PageHeader title={t('monitoringCenter.sections.points.title')}>{!connected && <NoConnectionNotice />}</PageHeader>
      <div className="-mt-1 flex shrink-0 flex-wrap items-center gap-3">
        <SearchFilter
          label={t('monitoringCenter.points.search')}
          clearLabel={t('monitoringCenter.points.clearSearch')}
          value={query}
          onChange={setQuery}
          className="w-full md:w-90"
        />
        {units.length > 0 && (
          <UnitSelect
            units={units}
            locations={locations}
            points={points}
            value={unitId}
            align="start"
            onChange={setUnitId}
          />
        )}
        <ToggleFilter
          label={t('monitoringCenter.status.offline')}
          icon={<StatusIcon status="offline" size="sm" />}
          count={offlineCount}
          active={offlineOnly}
          onChange={setOfflineOnly}
        />
      </div>
      {groups.length > 0 ? (
        <div className="no-scrollbar relative -mt-1 flex min-h-0 flex-1 flex-col gap-5 focus-ring xl:-mb-10 xl:overflow-y-auto xl:mask-b-from-[calc(100%-4.5rem)] xl:pb-18">
          {groups.map(({ unit, parentName, locations: shown }) => (
            <PointsUnitGroup
              key={unit?.id ?? 'no-unit'}
              name={unit?.name ?? (units.length > 0 ? t('monitoringCenter.points.noUnit') : undefined)}
              parentName={parentName}
              locationCount={shown.length}
            >
              {shown.map((location) => (
                <PointsLocationCard key={location.id} name={location.name} count={location.points.length}>
                  {location.points.map((point) => {
                    const status = pointStatus(point, alerts)
                    return (
                      <PointItem
                        key={point.id}
                        name={point.name}
                        status={status}
                        offlineFor={
                          status === 'offline' && point.lastSeenAt ? formatElapsed(point.lastSeenAt, now) : undefined
                        }
                      />
                    )
                  })}
                </PointsLocationCard>
              ))}
            </PointsUnitGroup>
          ))}
        </div>
      ) : (
        <p role="status" className="py-10 text-center text-sm text-muted-foreground">
          {locations.length > 0 ? t('monitoringCenter.points.notFound') : t('monitoringCenter.points.noLocations')}
        </p>
      )}
    </>
  )
}

export default PointsSection
