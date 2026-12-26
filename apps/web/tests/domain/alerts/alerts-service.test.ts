import { describe, expect, it } from 'vitest'
import { isLate, pointStatus, secondsFromSignal, showsBothTimes, signalSnapshot, sortOpenAlerts } from '@/domain/alerts/alerts-service'
import type { OpenAlert, OpenAlertStatus, Snapshot } from '@/domain/alerts/alerts'
import type { Point } from '@/domain/points/points'

const at = (minutes: number) => new Date(minutes * 60_000)
const alert = (id: string, status: OpenAlertStatus, created: number, detected = created): OpenAlert => ({
  id,
  pointId: 'point',
  status,
  createdAt: at(created),
  detectedAt: at(detected),
})
const point = (online: boolean): Point => ({ id: 'point', name: 'Point', locationId: 'bus', online, lastSeenAt: at(0) })

describe('isLate', () => {
  it('is late only when it took more than the limit to arrive', () => {
    expect(isLate(alert('a', 'new', 15, 10))).toBe(false)
    expect(isLate(alert('a', 'new', 16, 10))).toBe(true)
  })
})

describe('showsBothTimes', () => {
  it('shows both times only when they are a minute or more apart', () => {
    expect(showsBothTimes(alert('a', 'new', 10.5, 10))).toBe(false)
    expect(showsBothTimes(alert('a', 'new', 11, 10))).toBe(true)
    expect(showsBothTimes(alert('a', 'new', 10, 11))).toBe(true)
  })
})

describe('snapshots', () => {
  const signal = alert('a', 'new', 10)
  const snapshot = (seconds: number): Snapshot => ({
    id: `${seconds}`,
    url: '',
    capturedAt: new Date(signal.detectedAt.getTime() + seconds * 1000),
    handBox: null,
  })

  it('tells how far each one is from the signal', () => {
    expect([-4, 0, 2].map((seconds) => secondsFromSignal(snapshot(seconds), signal))).toEqual([-4, 0, 2])
  })

  it('finds the one closest to the signal', () => {
    expect(signalSnapshot([snapshot(-4), snapshot(0), snapshot(2)], signal)?.id).toBe('0')
    expect(signalSnapshot([], signal)).toBeUndefined()
  })
})

describe('sortOpenAlerts', () => {
  it('puts new alerts first, the most recent at the top', () => {
    const alerts = [alert('ack', 'acknowledged', 40), alert('old', 'new', 31), alert('recent', 'new', 52)]
    expect(sortOpenAlerts(alerts).map(({ id }) => id)).toEqual(['recent', 'old', 'ack'])
  })
})

describe('pointStatus', () => {
  it('shows an open alert over the connection, and a new one over an acknowledged one', () => {
    expect(pointStatus(point(false), [alert('a', 'acknowledged', 1)])).toBe('acknowledged')
    expect(pointStatus(point(true), [alert('a', 'acknowledged', 1), alert('b', 'new', 2)])).toBe('new')
  })

  it('shows the connection when there is no open alert', () => {
    expect(pointStatus(point(true), [])).toBe('online')
    expect(pointStatus(point(false), [])).toBe('offline')
  })
})
