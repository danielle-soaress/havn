import { MapPinIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { pointStatus, type OpenAlert, type PointStatus } from '@/domain/alerts/alerts.ts'
import { countOnline, pointsInLocations, type Location, type Point, type Unit } from '@/domain/points/points.ts'
import Panel from '@/shared/components/Panel.tsx'
import SegmentedControl, { type SegmentedOption } from '@/shared/components/SegmentedControl.tsx'
import SelectMenu from '@/shared/components/SelectMenu.tsx'
import { formatElapsed } from '@/shared/lib/time.ts'
import { statusLabels } from '../statusLabels.ts'
import LocationCard from './LocationCard.tsx'
import PointItem from './PointItem.tsx'
import StatusIcon from './StatusIcon.tsx'

type StatusFilter = PointStatus | 'all'

const ALL = 'all'
const statuses: PointStatus[] = ['online', 'new', 'acknowledged', 'offline']

const filterOptions: SegmentedOption<StatusFilter>[] = [
  { value: ALL, label: 'Todas' },
  ...statuses.map((status) => ({
    value: status,
    label: statusLabels[status],
    icon: <StatusIcon status={status} size="sm" />,
  })),
]

function PointsPanel({
  units,
  locations,
  points,
  alerts,
  now,
}: {
  units: Unit[]
  locations: Location[]
  points: Point[]
  alerts: OpenAlert[]
  now: Date
}) {
  const [locationId, setLocationId] = useState(ALL)
  const [status, setStatus] = useState<StatusFilter>(ALL)

  const selected = locations.find((location) => location.id === locationId)
  const shownLocations = selected ? [selected] : locations
  const shownPoints = pointsInLocations(points, shownLocations)

  const groups = shownLocations
    .map((location) => ({
      location,
      unitName: units.find((unit) => unit.id === location.unitId)?.name,
      points: pointsInLocations(shownPoints, [location])
        .map((point) => ({ point, status: pointStatus(point, alerts) }))
        .filter((item) => status === ALL || item.status === status),
    }))
    .filter((group) => group.points.length > 0)

  const onlineOf = (some: Point[]) => `${countOnline(some)} de ${some.length}`
  const locationOptions = [
    { value: ALL, label: 'Todos os locais', detail: onlineOf(pointsInLocations(points, locations)) },
    ...locations.map((location) => ({
      value: location.id,
      label: location.name,
      detail: onlineOf(pointsInLocations(points, [location])),
    })),
  ]

  return (
    <Panel
      title="Pontos online"
      action={
        <SelectMenu
          label="Local"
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
          <span className="text-xl font-semibold tracking-normal text-muted-foreground">de {shownPoints.length}</span>
        </p>
        <SegmentedControl label="Filtrar pontos por status" options={filterOptions} value={status} onChange={setStatus} />
      </div>

      {groups.length > 0 ? (
        <div className="no-scrollbar relative mt-1 flex min-h-0 flex-1 flex-col gap-3 rounded-t-[1.25rem] outline-none focus-visible:ring-2 focus-visible:ring-ring xl:overflow-y-auto xl:mask-b-from-[calc(100%-3.5rem)] xl:pb-6">
          {groups.map((group) => (
            <LocationCard key={group.location.id} name={group.location.name} unitName={group.unitName}>
              {group.points.map((item) => (
                <PointItem
                  key={item.point.id}
                  name={item.point.name}
                  status={item.status}
                  offlineFor={item.status === 'offline' ? formatElapsed(item.point.lastSeenAt, now) : undefined}
                />
              ))}
            </LocationCard>
          ))}
        </div>
      ) : (
        <p className="py-10 text-center text-sm text-muted-foreground">Nenhum ponto com esse filtro.</p>
      )}
    </Panel>
  )
}

export default PointsPanel
