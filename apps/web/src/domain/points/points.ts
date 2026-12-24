export interface Unit {
  id: string
  name: string
  parentId: string | null
}

export interface Location {
  id: string
  name: string
  unitId: string | null
}

export interface Point {
  id: string
  name: string
  locationId: string
  online: boolean
  lastSeenAt: Date
}

export interface UnitInTree extends Unit {
  depth: number
}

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
