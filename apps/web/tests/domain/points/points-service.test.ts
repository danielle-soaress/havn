import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as pointsRepository from '@/domain/points/points-repository'
import {
  countOnline,
  describePoint,
  groupByLocation,
  groupByUnit,
  isPointInUnits,
  locationsInUnit,
  pointsInLocations,
  unitTree,
  watchPoints,
  withConnection,
  withUnknownConnection,
  type LivePoints,
} from '@/domain/points/points-service'
import type { Location, Point, PointConnection, PointsData, Unit } from '@/domain/points/points'
import { currentTime } from '@/shared/lib/clock'

vi.mock('@/domain/points/points-repository')

const units: Unit[] = [
  { id: 'north', name: 'North', parentId: null },
  { id: 'terminals', name: 'Terminals', parentId: null },
  { id: 'line-1', name: 'Line 1', parentId: 'north' },
]
const locations: Location[] = [
  { id: 'bus', name: 'Bus', type: 'vehicle', unitId: 'line-1' },
  { id: 'terminal', name: 'Terminal', type: 'fixed_site', unitId: 'terminals' },
  { id: 'remote', name: 'Remote', type: 'remote', unitId: null },
]
const lastSeenAt = new Date(0)
const points: Point[] = [
  { id: 'front', name: 'Front', locationId: 'bus', connection: 'online', lastSeenAt },
  { id: 'platform', name: 'Platform', locationId: 'terminal', connection: 'offline', lastSeenAt },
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
  const data: PointsData = {
    units: [...units, { id: 'empty', name: 'Empty', parentId: null }],
    locations: [
      { id: 'bus-10', name: 'Ônibus 10', type: 'vehicle', unitId: 'line-1' },
      { id: 'bus-9', name: 'Ônibus 9', type: 'vehicle', unitId: 'line-1' },
      { id: 'terminal', name: 'Terminal', type: 'fixed_site', unitId: 'terminals' },
      { id: 'remote', name: 'Remote', type: 'remote', unitId: null },
    ],
    points: [
      { id: 'rear', name: 'Rear', locationId: 'bus-9', connection: 'offline', lastSeenAt },
      { id: 'front', name: 'Front', locationId: 'bus-9', connection: 'online', lastSeenAt },
      { id: 'platform', name: 'Platform', locationId: 'terminal', connection: 'online', lastSeenAt },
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
    expect(names({ only: (point: Point) => point.connection !== 'online' })).toEqual([['Line 1', ['Ônibus 9', 'Rear']]])
  })
})

describe('watchPoints', () => {
  const change: Record<string, (connection: PointConnection, usedCredentialIds?: string[]) => void> = {}
  const stop = vi.fn()
  let live: LivePoints = new Map()
  const connectionOf = (id: string) => withConnection(points, live).find((point) => point.id === id)?.connection

  beforeEach(() => {
    vi.resetAllMocks()
    live = new Map()
    vi.mocked(pointsRepository.watchConnection).mockImplementation((pointId, callback) => {
      change[pointId] = callback
      return stop
    })
  })

  it('shows each camera as online, paused or offline as it changes', () => {
    watchPoints(['front', 'platform'], (changed) => (live = changed))
    change.platform('online')
    expect(connectionOf('platform')).toBe('online')
    change.platform('paused')
    expect(connectionOf('platform')).toBe('paused')
    expect(countOnline(withConnection(points, live))).toBe(1)
  })

  it('tells when another device takes the place of one that was already there', () => {
    const credentialsOf = () => withConnection(points, live).find(({ id }) => id === 'platform')?.usedCredentialIds
    watchPoints(['platform'], (changed) => (live = changed))
    change.platform('online', ['old'])
    change.platform('online', ['old', 'new'])
    expect(credentialsOf()).toEqual(['old', 'new'])
    change.platform('online', ['new'])
    expect(credentialsOf()).toEqual(['new'])
    change.platform('offline')
    expect(credentialsOf()).toEqual([])
  })

  it('remembers when a camera left', () => {
    watchPoints(['platform'], (changed) => (live = changed))
    change.platform('online')
    const before = currentTime().getTime()
    change.platform('offline')
    const [, platform] = withConnection(points, live)
    expect(platform.connection).toBe('offline')
    expect(platform.lastSeenAt?.getTime()).toBeGreaterThanOrEqual(before)
  })

  it('keeps the time from the database for a camera that was already offline', () => {
    const onChange = vi.fn()
    watchPoints(['platform'], onChange)
    change.platform('offline')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('stops following every camera', () => {
    watchPoints(['front', 'platform'], vi.fn())()
    expect(stop).toHaveBeenCalledTimes(2)
  })

  describe('when the monitoring center loses the connection to a camera', () => {
    beforeEach(() => vi.useFakeTimers())
    afterEach(() => vi.useRealTimers())

    it('waits 10 s before saying that it does not know', () => {
      watchPoints(['platform'], (changed) => (live = changed))
      change.platform('online')
      change.platform('unknown')
      vi.advanceTimersByTime(9_000)
      expect(connectionOf('platform')).toBe('online')
      change.platform('online')
      vi.advanceTimersByTime(60_000)
      expect(connectionOf('platform')).toBe('online')

      change.platform('unknown')
      change.platform('unknown')
      vi.advanceTimersByTime(10_000)
      expect(connectionOf('platform')).toBe('unknown')
    })

    it('counts the time offline from when it last heard from the camera', () => {
      watchPoints(['platform'], (changed) => (live = changed))
      change.platform('online')
      change.platform('unknown')
      vi.advanceTimersByTime(10_000)
      const lost = withConnection(points, live)[1].lastSeenAt
      expect(lost).not.toBeNull()
      vi.advanceTimersByTime(60_000)
      change.platform('offline')
      expect(withConnection(points, live)[1]).toMatchObject({ connection: 'offline', lastSeenAt: lost })
    })

    it('keeps the time from the database for a camera that never came online', () => {
      watchPoints(['platform'], (changed) => (live = changed))
      change.platform('unknown')
      vi.advanceTimersByTime(10_000)
      change.platform('offline')
      expect(withConnection(points, live)[1]).toMatchObject({ connection: 'offline', lastSeenAt })
    })

    it('forgets a camera that it stopped following', () => {
      const onChange = vi.fn()
      const stopWatching = watchPoints(['platform'], onChange)
      change.platform('unknown')
      stopWatching()
      change.platform('unknown')
      vi.advanceTimersByTime(60_000)
      expect(onChange).not.toHaveBeenCalled()
    })
  })
})

describe('withUnknownConnection', () => {
  it('counts no camera as online', () => {
    const unknown = withUnknownConnection(points)
    expect(unknown.map(({ connection }) => connection)).toEqual(['unknown', 'unknown'])
    expect(countOnline(unknown)).toBe(0)
  })
})
