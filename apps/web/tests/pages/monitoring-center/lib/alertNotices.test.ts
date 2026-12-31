import { describe, expect, it } from 'vitest'
import type { Alert } from '@/domain/alerts/alerts'
import type { AlertLimits } from '@/domain/settings/settings'
import { keepNotice, receivedNotice } from '@/pages/monitoring-center/lib/alertNotices'

const limits = { lateAlertMinutes: 5 } as AlertLimits
const at = (minutes: number) => new Date(minutes * 60_000)
const alert = (id: string, changes: Partial<Alert> = {}): Alert => ({
  id,
  pointId: 'point',
  status: 'new',
  assignedTo: null,
  caseId: null,
  detectedAt: at(10),
  createdAt: at(10),
  waitingSince: at(10),
  unitNotifiedAt: null,
  orgNotifiedAt: null,
  assignedAt: null,
  helpCalledAt: null,
  confirmedAt: null,
  fromOtherUnit: false,
  ...changes,
})
const taken = (assignedTo: string) => alert('a', { status: 'acknowledged', assignedTo })
const typeOf = (previous: Alert[], received: Alert[]) => receivedNotice(previous, received, 'marina', limits)?.type

describe('receivedNotice', () => {
  it('announces an alert that just arrived', () => {
    expect(receivedNotice([alert('a')], [alert('b'), alert('a')], 'marina', limits)).toEqual({ type: 'new', alert: alert('b') })
  })

  it('says nothing about a late alert or one someone already took', () => {
    expect(typeOf([], [alert('a', { createdAt: at(30) })])).toBeUndefined()
    expect(typeOf([], [taken('paula')])).toBeUndefined()
    expect(typeOf([alert('a')], [taken('paula')])).toBeUndefined()
  })

  it('announces an alert of another unit once it reaches this one', () => {
    expect(typeOf([], [alert('a', { fromOtherUnit: true, unitNotifiedAt: at(13), orgNotifiedAt: at(15) })])).toBe('other-unit')
  })

  it('announces again when nobody answered', () => {
    expect(typeOf([alert('a')], [alert('a', { unitNotifiedAt: at(13) })])).toBe('unanswered')
    expect(typeOf([alert('a', { unitNotifiedAt: at(13) })], [alert('a', { unitNotifiedAt: at(13) })])).toBeUndefined()
  })

  it('announces an alert that returned, in another way to who had it', () => {
    const returned = [alert('a', { waitingSince: at(20) })]
    expect(typeOf([taken('paula')], returned)).toBe('new')
    expect(typeOf([taken('marina')], returned)).toBe('returned')
    expect(typeOf([alert('a')], returned)).toBe('new')
  })
})

describe('keepNotice', () => {
  const notice = { type: 'new', alert: alert('a') } as const

  it('keeps the notice while nobody took the alert', () => {
    expect(keepNotice(notice, [alert('a')], [], limits)).toBe(notice)
  })

  it('closes when someone took it, or shows the next one that arrived', () => {
    expect(keepNotice(notice, [taken('paula')], [], limits)).toBeNull()
    expect(keepNotice(notice, [taken('paula'), alert('b')], [], limits)).toEqual({ type: 'new', alert: alert('b') })
    expect(keepNotice(notice, [taken('paula'), alert('b')], [alert('b')], limits)).toBeNull()
  })
})
