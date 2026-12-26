import * as pointsRepository from './points-repository.ts'
import type { Location, Point, PointsData, Unit, UnitInTree } from './points.ts'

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

export function pointsInLocations(points: Point[], locations: Location[]): Point[] {
  const ids = new Set(locations.map((location) => location.id))
  return points.filter((point) => ids.has(point.locationId))
}

export function countOnline(points: Point[]): number {
  return points.filter((point) => point.online).length
}

export function describePoint(
  pointId: string,
  { points, locations, units }: { points: Point[]; locations: Location[]; units: Unit[] },
): { name: string; place: string; address?: string } {
  const point = points.find(({ id }) => id === pointId)
  const location = locations.find(({ id }) => id === point?.locationId)
  const unit = units.find(({ id }) => id === location?.unitId)
  return {
    name: point?.name ?? '',
    place: [location?.name, unit?.name].filter(Boolean).join(' · '),
    address: location?.address,
  }
}

export function loadPoints(): Promise<PointsData> {
  return pointsRepository.loadPoints()
}
