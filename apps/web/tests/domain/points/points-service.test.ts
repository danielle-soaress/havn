import { describe, expect, it } from 'vitest'
import { countOnline, describePoint, groupByLocation, groupByUnit, isPointInUnits, locationsInUnit, pointsInLocations, unitTree } from '@/domain/points/points-service'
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

describe('isPointInUnits', () => {
  const isOwn = (pointId: string, ...unitIds: (string | null)[]) => isPointInUnits(pointId, unitIds, { points, locations, units })

  it('covers the units below, and everything for who has no unit', () => {
    expect(isOwn('front', 'north')).toBe(true)
    expect(isOwn('front', 'terminals')).toBe(false)
    expect(isOwn('front', 'terminals', 'line-1')).toBe(true)
    expect(isOwn('front', null)).toBe(true)
  })
})

describe('describePoint', () => {
  it('names the point, its location and its unit', () => {
    expect(describePoint('front', { points, locations, units })).toEqual({ name: 'Front', place: 'Bus · Line 1', locationId: 'bus', locationName: 'Bus' })
  })
})

describe('groupByLocation', () => {
  it('keeps the order in which each location first appears', () => {
    const items = [{ id: 1, locationId: 'bus' }, { id: 2, locationId: 'terminal' }, { id: 3, locationId: 'bus' }]
    expect(groupByLocation(items).map((group) => group.map(({ id }) => id))).toEqual([[1, 3], [2]])
  })
})

describe('points', () => {
  it('finds the points of the locations and counts the ones online', () => {
    expect(pointsInLocations(points, [locations[0]]).map(({ id }) => id)).toEqual(['front'])
    expect(countOnline(points)).toBe(1)
  })
})

describe('groupByUnit', () => {
  const data = {
    units: [...units, { id: 'empty', name: 'Empty', parentId: null }],
    locations: [
      { id: 'bus-10', name: 'Ônibus 10', unitId: 'line-1' },
      { id: 'bus-9', name: 'Ônibus 9', unitId: 'line-1' },
      { id: 'terminal', name: 'Terminal', unitId: 'terminals' },
      { id: 'remote', name: 'Remote', unitId: null },
    ],
    points: [
      { id: 'rear', name: 'Rear', locationId: 'bus-9', online: false, lastSeenAt },
      { id: 'front', name: 'Front', locationId: 'bus-9', online: true, lastSeenAt },
      { id: 'platform', name: 'Platform', locationId: 'terminal', online: true, lastSeenAt },
    ],
  }
  const names = (filter = {}) =>
    groupByUnit(data, filter).map((group) => [
      group.unit?.name ?? null,
      ...group.locations.map((location) => [location.name, ...location.points.map(({ name }) => name)]),
    ])

  it('orders by name, leaves the locations without a unit for last and skips units that only hold other units', () => {
    expect(names()).toEqual([
      ['Empty'],
      ['Line 1', ['Ônibus 9', 'Front', 'Rear'], ['Ônibus 10']],
      ['Terminals', ['Terminal', 'Platform']],
      [null, ['Remote']],
    ])
    expect(groupByUnit(data)[1].parentName).toBe('North')
  })

  it('searches locations and cameras, ignoring accents and case', () => {
    expect(names({ query: 'onibus 9' })).toEqual([['Line 1', ['Ônibus 9', 'Front', 'Rear']]])
    expect(names({ query: 'REAR' })).toEqual([['Line 1', ['Ônibus 9', 'Rear']]])
    expect(names({ query: 'nothing' })).toEqual([])
  })

  it('shows only the chosen unit, with the ones below it', () => {
    expect(names({ unitId: 'north' })).toEqual([['Line 1', ['Ônibus 9', 'Front', 'Rear'], ['Ônibus 10']]])
  })

  it('keeps only the cameras asked for, and hides the locations left empty', () => {
    expect(names({ only: (point: Point) => !point.online })).toEqual([['Line 1', ['Ônibus 9', 'Rear']]])
  })
})
