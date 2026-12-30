import { currentTime } from '@/shared/lib/clock.ts'
import * as pointsRepository from './points-repository.ts'
import type {
  Location,
  LocationWithPoints,
  Point,
  PointConnection,
  PointsData,
  PointsFilter,
  Unit,
  UnitGroup,
  UnitInTree,
} from './points.ts'

export function unitTree(units: Unit[], parentId: string | null = null, depth = 0): UnitInTree[] {
  return units
    .filter((unit) => unit.parentId === parentId)
    .flatMap((unit) => [{ ...unit, depth }, ...unitTree(units, unit.id, depth + 1)])
}

export function locationsInUnit(locations: Location[], units: Unit[], unitId: string | null): Location[] {
  if (unitId === null) return locations
  const ids = new Set([unitId, ...unitTree(units, unitId).map((unit) => unit.id)])
  return locations.filter((location) => location.unitId !== null && ids.has(location.unitId))
}

export function isPointInUnits(
  pointId: string,
  unitIds: (string | null)[],
  { points, locations, units }: Pick<PointsData, 'points' | 'locations' | 'units'>,
): boolean {
  const point = points.find(({ id }) => id === pointId)
  const pointLocation = locations.filter(({ id }) => id === point?.locationId)
  return pointLocation.length === 0 || unitIds.some((unitId) => locationsInUnit(pointLocation, units, unitId).length > 0)
}

export function pointsInLocations(points: Point[], locations: Location[]): Point[] {
  const ids = new Set(locations.map((location) => location.id))
  return points.filter((point) => ids.has(point.locationId))
}

export function countOnline(points: Point[]): number {
  return points.filter((point) => point.connection === 'online').length
}

export function describePoint(
  pointId: string,
  { points, locations, units }: { points: Point[]; locations: Location[]; units: Unit[] },
): { name: string; place: string; address?: string; locationId?: string; locationName?: string } {
  const point = points.find(({ id }) => id === pointId)
  const location = locations.find(({ id }) => id === point?.locationId)
  const unit = units.find(({ id }) => id === location?.unitId)
  return {
    name: point?.name ?? '',
    place: [location?.name, unit?.name].filter(Boolean).join(' · '),
    address: location?.address,
    locationId: location?.id,
    locationName: location?.name,
  }
}

export function groupByLocation<Item extends { locationId?: string }>(items: Item[]): Item[][] {
  const ids = [...new Set(items.map(({ locationId }) => locationId))]
  return ids.map((id) => items.filter(({ locationId }) => locationId === id))
}

const nameOrder = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })

function sortByName<Item extends { name: string }>(items: Item[]): Item[] {
  return items.toSorted((a, b) => nameOrder.compare(a.name, b.name))
}

function plainText(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
}

function findPoints(location: Location, points: Point[], { query = '', only }: PointsFilter): LocationWithPoints | null {
  const wanted = plainText(query)
  const matches = (name: string) => plainText(name).includes(wanted)
  const found = sortByName(pointsInLocations(points, [location])).filter(
    (point) => (matches(location.name) || matches(point.name)) && (!only || only(point)),
  )
  const keepsEmpty = !only && matches(location.name)
  return found.length > 0 || keepsEmpty ? { ...location, points: found } : null
}

export function groupByUnit(
  { units, locations, points }: Pick<PointsData, 'units' | 'locations' | 'points'>,
  filter: PointsFilter = {},
): UnitGroup[] {
  const { unitId = null, query = '', only } = filter
  const filtering = plainText(query) !== '' || only !== undefined
  const tree = unitTree(sortByName(units))
  const chosen = unitId === null ? null : new Set([unitId, ...unitTree(units, unitId).map(({ id }) => id)])
  const locationsOf = (id: string | null) =>
    sortByName(locations.filter((location) => location.unitId === id))
      .map((location) => findPoints(location, points, filter))
      .filter((location) => location !== null)

  const groups: UnitGroup[] = tree
    .filter(({ id }) => !chosen || chosen.has(id))
    .map((unit) => ({
      unit,
      parentName: units.find(({ id }) => id === unit.parentId)?.name,
      locations: locationsOf(unit.id),
    }))
    .filter(
      (group) => group.locations.length > 0 || (!filtering && !units.some(({ parentId }) => parentId === group.unit.id)),
    )

  const withoutUnit = chosen ? [] : locationsOf(null)
  return withoutUnit.length > 0 ? [...groups, { unit: null, locations: withoutUnit }] : groups
}

export function loadPoints(): Promise<PointsData> {
  return pointsRepository.loadPoints()
}

export type LivePoints = ReadonlyMap<string, Pick<Point, 'connection' | 'lastSeenAt'>>

export function withConnection(points: Point[], live: LivePoints): Point[] {
  return points.map((point) => ({ ...point, ...live.get(point.id) }))
}

function changeConnection(live: LivePoints, pointId: string, connection: PointConnection): LivePoints {
  const before = live.get(pointId)
  if (!before && connection === 'offline') return live
  if (before?.connection === connection) return live
  const lastSeenAt = connection === 'offline' ? currentTime() : null
  return new Map(live).set(pointId, { connection, lastSeenAt })
}

export function watchPoints(pointIds: string[], onChange: (live: LivePoints) => void): () => void {
  let live: LivePoints = new Map()
  const stops = pointIds.map((id) =>
    pointsRepository.watchConnection(id, (connection) => {
      const changed = changeConnection(live, id, connection)
      if (changed === live) return
      live = changed
      onChange(live)
    }),
  )
  return () => stops.forEach((stop) => stop())
}
