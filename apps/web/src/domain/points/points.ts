export interface Unit {
  id: string
  name: string
  parentId: string | null
}

export type LocationType = 'vehicle' | 'fixed_site' | 'remote'

export interface Location {
  id: string
  name: string
  type: LocationType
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
  usedCredentialIds?: string[]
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

export interface NewLocation {
  name: string
  type: LocationType
  unitId: string | null
  address: string
}

export type NewPoint = Pick<Point, 'id' | 'name'>

export interface CameraSuggestion {
  label: string
  name: string
}

export type AddPointsFailure = 'name-taken' | 'demo-limit' | 'refused' | 'unavailable'

export interface Credential {
  pointId: string
  code: string
}

export type PinRefusal = 'wrong' | 'locked' | 'missing'

export type CredentialFailure = `${PinRefusal}-pin` | 'open-alert' | 'refused' | 'unavailable'

export interface PointsData {
  units: Unit[]
  locations: Location[]
  points: Point[]
}
