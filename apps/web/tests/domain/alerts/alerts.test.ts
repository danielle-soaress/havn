import { describe, expect, it } from 'vitest'
import { isLate, pointStatus, sortOpenAlerts, type OpenAlert, type OpenAlertStatus } from '@/domain/alerts/alerts'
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
