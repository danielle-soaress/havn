import { PlusIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { interruptionDuringAlert, isPointIn, pointStatus } from '@/domain/alerts/alerts-service.ts'
import type { Alert } from '@/domain/alerts/alerts.ts'
import { groupByUnit, locationsInUnit, pointsInLocations } from '@/domain/points/points-service.ts'
import type { Point, PointsData } from '@/domain/points/points.ts'
import Button from '@/shared/components/Button.tsx'
import IconButton from '@/shared/components/IconButton.tsx'
import PageHeader from '@/shared/components/PageHeader.tsx'
import SearchFilter from '@/shared/components/filters/SearchFilter.tsx'
import ToggleFilter from '@/shared/components/filters/ToggleFilter.tsx'
import { formatElapsed } from '@/shared/lib/time.ts'
import NoConnectionNotice from '../../components/NoConnectionNotice.tsx'
import StatusIcon from '../../components/StatusIcon.tsx'
import PointItem from '../../components/PointItem.tsx'
import AddCameraDialog, { type AddCameraStart } from './components/AddCameraDialog.tsx'
import ConnectLink from './components/ConnectLink.tsx'
import PlaceChoices from './components/PlaceChoices.tsx'
import PointsLocationCard from './components/PointsLocationCard.tsx'
import PointsUnitGroup from './components/PointsUnitGroup.tsx'
import UnitSelect from '../../components/UnitSelect.tsx'

function PointsSection({
  data,
  alerts,
  connected,
  now,
  onAdded,
}: {
  data: PointsData
  alerts: Alert[]
  connected: boolean
  now: Date
  onAdded: () => void
}) {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const [unitId, setUnitId] = useState<string | null>(null)
  const [offlineOnly, setOfflineOnly] = useState(false)
  const [adding, setAdding] = useState<AddCameraStart | null>(null)

  const { units, locations, points } = data
  const isOffline = (point: Point) => isPointIn('offline', point, alerts)
  const offlineCount = pointsInLocations(points, locationsInUnit(locations, units, unitId)).filter(isOffline).length
  const groups = groupByUnit(data, { unitId, query, only: offlineOnly ? isOffline : undefined })

  const list = (
    <>
      <PageHeader title={t('monitoringCenter.sections.points.title')}>
        {!connected && <NoConnectionNotice />}
        <Button icon={PlusIcon} onClick={() => setAdding({ step: 'place' })} className="h-12 px-5">
          {t('monitoringCenter.points.add.action')}
        </Button>
      </PageHeader>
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
                        interruption={interruptionDuringAlert(point, alerts)}
                        offlineFor={
                          point.connection === 'offline' && point.lastSeenAt ? formatElapsed(point.lastSeenAt, now) : undefined
                        }
                        action={
                          <ConnectLink
                            name={point.name}
                            status={status}
                            onConnect={() => setAdding({ step: 'connect', points: [point] })}
                          />
                        }
                      />
                    )
                  })}
                  <li className="flex justify-center">
                    <IconButton
                      icon={PlusIcon}
                      label={t('monitoringCenter.points.add.toLocation', { name: location.name })}
                      onClick={() => setAdding({ step: 'cameras', location })}
                      className="bg-foreground/8 hover:bg-foreground/14"
                    />
                  </li>
                </PointsLocationCard>
              ))}
            </PointsUnitGroup>
          ))}
        </div>
      ) : (
        <p role="status" className="py-10 text-center text-sm text-muted-foreground">
          {t('monitoringCenter.points.notFound')}
        </p>
      )}
    </>
  )

  return (
    <>
      {locations.length > 0 ? list : <PlaceChoices onChoose={(type) => setAdding({ step: 'place', type })} />}
      {adding && <AddCameraDialog start={adding} data={data} onAdded={onAdded} onClose={() => setAdding(null)} />}
    </>
  )
}

export default PointsSection
