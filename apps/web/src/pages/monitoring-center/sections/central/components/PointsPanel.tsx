import { MapPinIcon, PlusIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { interruptionDuringAlert, isPointIn, pointStatus } from '@/domain/alerts/alerts-service.ts'
import type { Alert, PointStatus } from '@/domain/alerts/alerts.ts'
import { countOnline, pointsInLocations } from '@/domain/points/points-service.ts'
import type { Location, Point, Unit } from '@/domain/points/points.ts'
import Button from '@/shared/components/Button.tsx'
import Panel from '@/shared/components/Panel.tsx'
import OptionsFilter, { type FilterOption } from '@/shared/components/filters/OptionsFilter.tsx'
import SelectFilter from '@/shared/components/filters/SelectFilter.tsx'
import { formatElapsed } from '@/shared/lib/time.ts'
import LocationCard from './LocationCard.tsx'
import PointItem from '../../../components/PointItem.tsx'
import StatusIcon from '../../../components/StatusIcon.tsx'

type StatusFilter = PointStatus | 'all'

const ALL = 'all'
const statuses: PointStatus[] = ['online', 'new', 'acknowledged', 'paused', 'offline']

function PointsPanel({
  units,
  locations,
  points,
  alerts,
  now,
  addCameraHref,
}: {
  units: Unit[]
  locations: Location[]
  points: Point[]
  alerts: Alert[]
  now: Date
  addCameraHref?: string
}) {
  const { t } = useTranslation()
  const [locationId, setLocationId] = useState(ALL)
  const [status, setStatus] = useState<StatusFilter>(ALL)

  const filterOptions: FilterOption<StatusFilter>[] = [
    { value: ALL, label: t('monitoringCenter.points.allStatuses') },
    ...statuses.map((option) => ({
      value: option,
      label: t(`monitoringCenter.status.${option}`),
      icon: <StatusIcon status={option} size="sm" />,
    })),
  ]

  const selected = locations.find((location) => location.id === locationId)
  const shownLocations = selected ? [selected] : locations
  const shownPoints = pointsInLocations(points, shownLocations)

  const groups = shownLocations
    .map((location) => ({
      location,
      unitName: units.find((unit) => unit.id === location.unitId)?.name,
      points: pointsInLocations(shownPoints, [location])
        .filter((point) => status === ALL || isPointIn(status, point, alerts)),
    }))
    .filter((group) => group.points.length > 0)

  const onlineOf = (some: Point[]) =>
    t('monitoringCenter.onlineOfTotal', { online: countOnline(some), total: some.length })
  const locationOptions = [
    { value: ALL, label: t('monitoringCenter.points.allLocations'), detail: onlineOf(pointsInLocations(points, locations)) },
    ...locations.map((location) => ({
      value: location.id,
      label: location.name,
      detail: onlineOf(pointsInLocations(points, [location])),
    })),
  ]

  return (
    <Panel
      title={t('monitoringCenter.points.title')}
      action={
        <SelectFilter
          label={t('monitoringCenter.points.location')}
          icon={MapPinIcon}
          options={locationOptions}
          value={selected?.id ?? ALL}
          onChange={setLocationId}
        />
      }
    >
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <p className="flex items-baseline gap-2.5 text-[3.5rem] leading-14 font-bold tracking-[-0.04em] whitespace-nowrap">
          {countOnline(shownPoints)}
          <span className="text-xl font-semibold tracking-normal text-muted-foreground">{t('monitoringCenter.ofTotal', { total: shownPoints.length })}</span>
        </p>
        <OptionsFilter label={t('monitoringCenter.points.filter')} options={filterOptions} value={status} onChange={setStatus} />
      </div>

      {groups.length > 0 ? (
        <div className="no-scrollbar relative mt-1 flex min-h-0 flex-1 flex-col gap-3 focus-ring rounded-t-tile xl:overflow-y-auto xl:mask-b-from-[calc(100%-3.5rem)] xl:pb-6">
          {groups.map((group) => (
            <LocationCard key={group.location.id} name={group.location.name} unitName={group.unitName}>
              {group.points.map((point) => (
                <PointItem
                  key={point.id}
                  name={point.name}
                  status={pointStatus(point, alerts)}
                  interruption={interruptionDuringAlert(point, alerts)}
                  offlineFor={
                    point.connection === 'offline' && point.lastSeenAt ? formatElapsed(point.lastSeenAt, now) : undefined
                  }
                />
              ))}
            </LocationCard>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-5 py-10 text-center text-sm text-muted-foreground">
          <p>{t(points.length > 0 ? 'monitoringCenter.points.empty' : 'monitoringCenter.points.noCameras')}</p>
          {points.length === 0 && addCameraHref && (
            <Button href={addCameraHref} size="sm" icon={PlusIcon}>
              {t('monitoringCenter.points.add.first')}
            </Button>
          )}
        </div>
      )}
    </Panel>
  )
}

export default PointsPanel
