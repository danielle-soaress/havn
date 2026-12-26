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

export interface PointsData {
  units: Unit[]
  locations: Location[]
  points: Point[]
  checkedAt: Date
}
