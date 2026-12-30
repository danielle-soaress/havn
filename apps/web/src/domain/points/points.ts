export interface Unit {
  id: string
  name: string
  parentId: string | null
}

export interface Location {
  id: string
  name: string
  unitId: string | null
  address?: string
}

export type PointConnection = 'online' | 'paused' | 'offline' | 'unknown'

export interface Point {
  id: string
  name: string
  locationId: string
  connection: PointConnection
  lastSeenAt: Date | null
}

export interface UnitInTree extends Unit {
  depth: number
}

export interface LocationWithPoints extends Location {
  points: Point[]
}

export interface UnitGroup {
  unit: Unit | null
  parentName?: string
  locations: LocationWithPoints[]
}

export interface PointsFilter {
  unitId?: string | null
  query?: string
  only?: (point: Point) => boolean
}

export interface PointsData {
  units: Unit[]
  locations: Location[]
  points: Point[]
}
