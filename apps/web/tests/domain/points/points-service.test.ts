import { describe, expect, it } from 'vitest'
import { countOnline, describePoint, locationsInUnit, pointsInLocations, unitTree } from '@/domain/points/points-service'
import type { Location, Point, Unit } from '@/domain/points/points'

const units: Unit[] = [
  { id: 'north', name: 'North', parentId: null },
  { id: 'terminals', name: 'Terminals', parentId: null },
  { id: 'line-1', name: 'Line 1', parentId: 'north' },
]
const locations: Location[] = [
  { id: 'bus', name: 'Bus', unitId: 'line-1' },
  { id: 'terminal', name: 'Terminal', unitId: 'terminals' },
  { id: 'remote', name: 'Remote', unitId: null },
]
const lastSeenAt = new Date(0)
const points: Point[] = [
  { id: 'front', name: 'Front', locationId: 'bus', online: true, lastSeenAt },
  { id: 'platform', name: 'Platform', locationId: 'terminal', online: false, lastSeenAt },
]

describe('unitTree', () => {
  it('lists each unit right after its parent, with its depth', () => {
    expect(unitTree(units).map(({ id, depth }) => [id, depth])).toEqual([['north', 0], ['line-1', 1], ['terminals', 0]])
  })
})

describe('locationsInUnit', () => {
  it('includes the locations of the units below', () => {
    expect(locationsInUnit(locations, units, 'north').map(({ id }) => id)).toEqual(['bus'])
  })

  it('returns every location when no unit is chosen', () => {
    expect(locationsInUnit(locations, units, null)).toEqual(locations)
  })
})

describe('describePoint', () => {
  it('names the point, its location and its unit', () => {
    expect(describePoint('front', { points, locations, units })).toEqual({ name: 'Front', place: 'Bus · Line 1' })
  })
})

describe('points', () => {
  it('finds the points of the locations and counts the ones online', () => {
    expect(pointsInLocations(points, [locations[0]]).map(({ id }) => id)).toEqual(['front'])
    expect(countOnline(points)).toBe(1)
  })
})
