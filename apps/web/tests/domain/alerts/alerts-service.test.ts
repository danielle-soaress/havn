import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  alertInHands,
  alertsInCase,
  alertsTimeline,
  applyTimeLimits,
  canOpen,
  canRequestSnapshot,
  finishAlerts,
  handlingCheck,
  hasOpenAlerts,
  historyOf,
  isLate,
  joinCase,
  lastOperatorName,
  loadAlerts,
  requestSnapshot,
  pointStatus,
  secondsFromSignal,
  showsBothTimes,
  signalSnapshot,
  splitCase,
  takeAlert,
  waitingAlerts,
} from '@/domain/alerts/alerts-service'
import type { Alert, AlertEvent, AlertStatus, Snapshot } from '@/domain/alerts/alerts'
import type { Point } from '@/domain/points/points'

const at = (minutes: number) => new Date(minutes * 60_000)
const alert = (id: string, status: AlertStatus, created: number, detected = created, assignedTo: string | null = null): Alert => ({
  id,
  pointId: 'point',
  status,
  assignedTo,
  caseId: null,
  createdAt: at(created),
  detectedAt: at(detected),
  waitingSince: at(created),
  unitNotifiedAt: null,
  orgNotifiedAt: null,
  assignedAt: null,
  helpCalledAt: null,
  confirmedAt: null,
  fromOtherUnit: false,
})
const point = (online: boolean, id = 'point', locationId = 'bus'): Point => ({ id, name: 'Point', locationId, online, lastSeenAt: at(0) })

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
    requested: false,
  })

  it('tells how far each one is from the signal', () => {
    expect([-4, 0, 2].map((seconds) => secondsFromSignal(snapshot(seconds), signal))).toEqual([-4, 0, 2])
  })

  it('finds the one closest to the signal', () => {
    expect(signalSnapshot([snapshot(-4), snapshot(0), snapshot(2)], signal)?.id).toBe('0')
    expect(signalSnapshot([], signal)).toBeUndefined()
  })
})

const taken = (id: string, assignedTo: string, created = 1) => alert(id, 'acknowledged', created, created, assignedTo)
const idsOf = (alerts: Alert[]) => alerts.map(({ id }) => id)

describe('alertsTimeline', () => {
  it('shows alerts in any state, the most recent at the top', () => {
    const alerts = [alert('ended', 'ended', 20), alert('new', 'new', 52), alert('pending', 'pending_close', 31)]
    expect(idsOf(alertsTimeline(alerts))).toEqual(['new', 'pending', 'ended'])
  })
})

describe('waitingAlerts', () => {
  it('has only new alerts, the one that waits longest first', () => {
    const alerts = [alert('recent', 'new', 52), taken('taken', 'paula', 10), alert('old', 'new', 31), alert('p', 'pending_close', 5)]
    expect(idsOf(waitingAlerts(alerts))).toEqual(['old', 'recent'])
  })
})

describe('canOpen', () => {
  const all = {
    fresh: alert('new', 'new', 5),
    pending: alert('pending', 'pending_close', 4),
    mine: taken('mine', 'marina'),
    hers: taken('hers', 'paula'),
    ended: alert('ended', 'ended', 2, 2, 'marina'),
    dismissed: alert('dismissed', 'dismissed', 1, 1, 'marina'),
  }

  const points = [point(true), point(true, 'other-point', 'terminal')]
  const elsewhere: Alert = { ...alert('elsewhere', 'new', 6), pointId: 'other-point' }
  const openable = (alerts: Alert[]) => idsOf(alerts.filter((item) => canOpen(item, alerts, 'marina', points)))

  it('opens a new alert or one pending close when the operator is free', () => {
    const { mine: _, ...others } = all
    expect(openable([...Object.values(others), elsewhere])).toEqual(['new', 'pending', 'elsewhere'])
  })

  it('opens only the alert in hands and new ones of its location while the operator handles a case', () => {
    expect(openable([...Object.values(all), elsewhere])).toEqual(['new', 'mine'])
  })
})

describe('cases', () => {
  const first = taken('first', 'marina', 10)

  it('joins an alert to the one in hands, which stays the main one', async () => {
    const joined = await joinCase(alert('older', 'new', 5), first)
    const alerts = [...joined, alert('other', 'new', 1)]
    expect(joined.every((item) => item.status === 'acknowledged' && item.assignedTo === 'marina')).toBe(true)
    expect(idsOf(alertsInCase(joined[1], alerts))).toEqual(['first', 'older'])
    expect(alertInHands(alerts, 'marina')?.id).toBe('first')
  })

  it('adds a third camera to the same case', async () => {
    const [main, second] = await joinCase(alert('second', 'new', 11), first)
    const [again, third] = await joinCase(alert('third', 'new', 12), main)
    expect(idsOf(alertsInCase(main, [third, second, again]))).toEqual(['first', 'second', 'third'])
  })

  it('returns an alert split from the case to the waiting list', async () => {
    const [main, second] = await joinCase(alert('second', 'new', 11), first)
    const alerts = [main, await splitCase(second)]
    expect(idsOf(waitingAlerts(alerts))).toEqual(['second'])
    expect(idsOf(alertsInCase(main, alerts))).toEqual(['first'])
  })

  it('keeps a case in hands when its first alert is split from it', async () => {
    const [main, second] = await joinCase(alert('second', 'new', 11), first)
    expect(alertInHands([await splitCase(main), second], 'marina')?.id).toBe('second')
  })

  it('ends every alert of the case', async () => {
    const joined = await joinCase(alert('second', 'new', 11), first)
    const ended = await finishAlerts(joined, 'ended')
    expect(ended.map(({ status }) => status)).toEqual(['ended', 'ended'])
  })
})

describe('applyTimeLimits', () => {
  const eventsAt = async (minute: number, item: Alert) =>
    (await applyTimeLimits([item], at(minute))).map(({ event }) => event)

  it('notifies the unit again after 3 min and the other units after 5 min', async () => {
    const waiting = alert('a', 'new', 0)
    expect(await eventsAt(2.9, waiting)).toEqual([])
    expect(await eventsAt(3, waiting)).toEqual(['unit_notified'])
    const notified = { ...waiting, unitNotifiedAt: at(3) }
    expect(await eventsAt(4.9, notified)).toEqual([])
    expect(await eventsAt(5, notified)).toEqual(['org_notified'])
    expect(await eventsAt(30, { ...notified, orgNotifiedAt: at(5) })).toEqual([])
  })

  it('returns an alert to the unit after 10 min without a call', async () => {
    const mine = { ...taken('a', 'marina'), assignedAt: at(0), caseId: 'a' }
    expect(await eventsAt(9.9, mine)).toEqual([])
    const [{ alert: returned, event }] = await applyTimeLimits([mine], at(10))
    expect(event).toBe('returned_to_unit')
    expect(returned).toMatchObject({ status: 'new', assignedTo: null, assignedAt: null, caseId: null })
  })

  it('never takes the alert from an operator who called for help', async () => {
    expect(await eventsAt(60, { ...taken('a', 'marina'), assignedAt: at(0), helpCalledAt: at(1) })).toEqual([])
  })
})

describe('handlingCheck', () => {
  const mine: Alert = { ...taken('a', 'marina'), assignedAt: at(0) }

  it('warns in the last 2 min when nobody called', () => {
    expect(handlingCheck(mine, at(7.9))).toBeNull()
    expect(handlingCheck(mine, at(8))).toEqual({ type: 'returning', minutesLeft: 2 })
    expect(handlingCheck(mine, at(9.5))).toEqual({ type: 'returning', minutesLeft: 1 })
  })

  it('asks every 10 min whether an operator who called is still handling it', () => {
    const called = { ...mine, helpCalledAt: at(1) }
    expect(handlingCheck(called, at(9.9))).toBeNull()
    expect(handlingCheck(called, at(10))).toEqual({ type: 'still-handling' })
    expect(handlingCheck({ ...called, confirmedAt: at(11) }, at(20))).toBeNull()
    expect(handlingCheck({ ...called, confirmedAt: at(11) }, at(21))).toEqual({ type: 'still-handling' })
  })
})

describe('requesting a new image', () => {
  beforeEach(() => void vi.useFakeTimers())
  afterEach(() => void vi.useRealTimers())

  it('brings one more image from a camera that answers', async () => {
    const request = requestSnapshot(alert('a', 'acknowledged', 0))
    await vi.advanceTimersByTimeAsync(5000)
    expect(await request).toMatchObject({ requested: true, handBox: null })
  })

  it('gives up after 15 s without an answer', async () => {
    const answered = vi.fn()
    void requestSnapshot({ ...alert('a', 'acknowledged', 0), pointId: 'e0000000-0000-4000-8000-000000000009' }).then(answered)
    await vi.advanceTimersByTimeAsync(14_900)
    expect(answered).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(100)
    expect(answered).toHaveBeenCalledWith(null)
  })

  it('allows 3 extra images per alert, besides the first ones', () => {
    const image = (requested: boolean): Snapshot => ({ id: '', url: '', capturedAt: at(0), handBox: null, requested })
    const first = Array.from({ length: 5 }, () => image(false))
    expect(canRequestSnapshot([...first, image(true), image(true)])).toBe(true)
    expect(canRequestSnapshot([...first, image(true), image(true), image(true)])).toBe(false)
  })
})

describe('historyOf', () => {
  it('counts cameras joined in a row as one step', () => {
    const joined = (minute: number, userName = 'Marina'): AlertEvent => ({ type: 'case_joined', at: at(minute), userName })
    const history = historyOf([joined(1), joined(2), { type: 'police_called', at: at(3) }, joined(4), joined(5, 'Ana')])
    expect(history.map(({ type, count }) => [type, count])).toEqual([
      ['case_joined', 2],
      ['police_called', 1],
      ['case_joined', 1],
      ['case_joined', 1],
    ])
    expect(history[0].at).toEqual(at(2))
  })
})

describe('taking and finishing', () => {
  it('puts the alert in the hands of who took it', async () => {
    const { alert: mine, takenBy } = await takeAlert(alert('a', 'new', 1), { id: 'marina', name: 'Marina' })
    const alerts = [mine, taken('b', 'paula')]
    expect(takenBy).toBeNull()
    expect(mine.assignedAt).not.toBeNull()
    expect(alertInHands(alerts, 'marina')?.id).toBe('a')
    expect(alertInHands(alerts, 'ana')).toBeUndefined()
  })

  it('tells who took the alert first', async () => {
    const { arriving } = await loadAlerts({ scene: 'taken-first', pace: 1 })
    const { alert: lost, takenBy } = await takeAlert(arriving!, { id: 'marina', name: 'Marina' })
    expect(takenBy).toBe('Paula')
    expect(alertInHands([lost], 'marina')).toBeUndefined()
  })

  it('frees the operator when the alert ends', async () => {
    const [ended] = await finishAlerts([taken('a', 'marina')], 'ended')
    expect(ended.status).toBe('ended')
    expect(alertInHands([ended], 'marina')).toBeUndefined()
  })
})

describe('hasOpenAlerts', () => {
  it('counts an alert pending close as open', () => {
    expect(hasOpenAlerts([alert('a', 'ended', 1), alert('b', 'dismissed', 2)])).toBe(false)
    expect(hasOpenAlerts([alert('a', 'ended', 1), alert('b', 'pending_close', 2)])).toBe(true)
  })
})

describe('lastOperatorName', () => {
  it('finds who left last', () => {
    expect(lastOperatorName([{ type: 'signal_confirmed', at: at(1) }])).toBeUndefined()
    expect(
      lastOperatorName([
        { type: 'operator_left', at: at(2), userName: 'Paula' },
        { type: 'acknowledged', at: at(3), userName: 'Ana' },
        { type: 'operator_left', at: at(4), userName: 'Ana' },
      ]),
    ).toBe('Ana')
  })
})

describe('pointStatus', () => {
  it('shows an open alert over the connection, and a new one over an acknowledged one', () => {
    expect(pointStatus(point(false), [alert('a', 'acknowledged', 1)])).toBe('acknowledged')
    expect(pointStatus(point(true), [alert('a', 'acknowledged', 1), alert('b', 'new', 2)])).toBe('new')
  })

  it('shows the connection when nobody is handling the alert left open', () => {
    expect(pointStatus(point(true), [alert('a', 'pending_close', 1), alert('b', 'ended', 2)])).toBe('online')
  })

  it('shows the connection when there is no open alert', () => {
    expect(pointStatus(point(true), [])).toBe('online')
    expect(pointStatus(point(false), [])).toBe('offline')
  })
})
