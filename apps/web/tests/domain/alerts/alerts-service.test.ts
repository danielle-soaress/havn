import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as alertsRepository from '@/domain/alerts/alerts-repository'
import {
  alertInHands,
  alertsInCase,
  alertsTimeline,
  canOpen,
  canRequestSnapshot,
  finishCase,
  handlingCheck,
  hasOpenAlerts,
  historyOf,
  interruptionDuringAlert,
  isLate,
  isPointIn,
  isTimeApproximate,
  lastOperatorName,
  pointStatus,
  secondsFromSignal,
  showsBothTimes,
  signalSnapshot,
  snapshotRequestOf,
  takeAlert,
  waitingAlerts,
} from '@/domain/alerts/alerts-service'
import type { Alert, AlertEvent, AlertStatus, Snapshot } from '@/domain/alerts/alerts'
import type { Point } from '@/domain/points/points'

vi.mock('@/domain/alerts/alerts-repository')

const repository = vi.mocked(alertsRepository)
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
const point = (online: boolean, id = 'point', locationId = 'bus'): Point => ({
  id,
  name: 'Point',
  locationId,
  connection: online ? 'online' : 'offline',
  lastSeenAt: at(0),
})

describe('isLate', () => {
  it('is late only when it took more than the limit of the organization to arrive', () => {
    expect(isLate(alert('a', 'new', 15, 10), { lateAlertMinutes: 5 })).toBe(false)
    expect(isLate(alert('a', 'new', 16, 10), { lateAlertMinutes: 5 })).toBe(true)
    expect(isLate(alert('a', 'new', 16, 10), { lateAlertMinutes: 6 })).toBe(false)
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
    requestId: null,
  })

  it('tells how far each one is from the signal', () => {
    expect([-4, 0, 2].map((seconds) => secondsFromSignal(snapshot(seconds), signal))).toEqual([-4, 0, 2])
  })

  it('has an approximate time only for the ones taken around the signal', () => {
    expect([-4, 0, 2].map((seconds) => isTimeApproximate(snapshot(seconds), signal))).toEqual([true, false, true])
    expect(isTimeApproximate({ ...snapshot(30), requestId: 'request' }, signal)).toBe(false)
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

describe('handlingCheck', () => {
  const limits = { alertResolveMinutes: 10 }
  const mine: Alert = { ...taken('a', 'marina'), assignedAt: at(0) }

  it('warns in the last 2 min when nobody called', () => {
    expect(handlingCheck(mine, at(7.9), limits)).toBeNull()
    expect(handlingCheck(mine, at(8), limits)).toEqual({ type: 'returning', minutesLeft: 2 })
    expect(handlingCheck(mine, at(9.5), limits)).toEqual({ type: 'returning', minutesLeft: 1 })
  })

  it('asks whether an operator who called is still handling it', () => {
    const called = { ...mine, helpCalledAt: at(1) }
    expect(handlingCheck(called, at(9.9), limits)).toBeNull()
    expect(handlingCheck(called, at(10), limits)).toEqual({ type: 'still-handling' })
    expect(handlingCheck({ ...called, confirmedAt: at(11) }, at(20), limits)).toBeNull()
    expect(handlingCheck({ ...called, confirmedAt: at(11) }, at(21), limits)).toEqual({ type: 'still-handling' })
  })

  it('follows the limit of the organization', () => {
    expect(handlingCheck(mine, at(17.9), { alertResolveMinutes: 20 })).toBeNull()
    expect(handlingCheck(mine, at(18), { alertResolveMinutes: 20 })).toEqual({ type: 'returning', minutesLeft: 2 })
  })
})

describe('cases', () => {
  const inCase = (id: string, created: number): Alert => ({ ...taken(id, 'marina', created), caseId: 'first' })
  const alerts = [inCase('older', 5), inCase('first', 10), alert('other', 'new', 1)]

  it('keeps the alert that started the case as the main one', () => {
    expect(alertInHands(alerts, 'marina')?.id).toBe('first')
    expect(idsOf(alertsInCase(alerts[0], alerts))).toEqual(['first', 'older'])
  })

  it('keeps a case in hands when its first alert is split from it', () => {
    expect(alertInHands([inCase('older', 5), alert('first', 'new', 10)], 'marina')?.id).toBe('older')
  })
})

describe('extra images', () => {
  const image = (requestId: string | null): Snapshot => ({ id: '', url: '', capturedAt: at(0), handBox: null, requestId })
  const request = (requestId: string, minute: number): AlertEvent => ({ type: 'snapshot_requested', at: at(minute), requestId })

  it('allows as many as the organization chose, besides the first ones', () => {
    const first = Array.from({ length: 5 }, () => image(null))
    expect(canRequestSnapshot([...first, image('1'), image('2')], { extraSnapshotsMax: 3 })).toBe(true)
    expect(canRequestSnapshot([...first, image('1'), image('2'), image('3')], { extraSnapshotsMax: 3 })).toBe(false)
    expect(canRequestSnapshot(first, { extraSnapshotsMax: 0 })).toBe(false)
  })

  it('waits 15 s for the camera, and accepts an image that comes later', () => {
    const events = [request('1', 1)]
    expect(snapshotRequestOf({ events: [], snapshots: [image(null)] }, at(1))).toBeNull()
    expect(snapshotRequestOf({ events, snapshots: [image(null)] }, at(1.24))).toBe('waiting')
    expect(snapshotRequestOf({ events, snapshots: [] }, at(1.25))).toBe('failed')
    expect(snapshotRequestOf({ events, snapshots: [image('1')] }, at(1.3))).toBeNull()
    expect(snapshotRequestOf({ events: [...events, request('2', 2)], snapshots: [image('1')] }, at(2))).toBe('waiting')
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

describe('actions', () => {
  beforeEach(() => void vi.resetAllMocks())

  it('puts the alert in the hands of who took it', async () => {
    const mine = taken('a', 'marina')
    repository.takeAlert.mockResolvedValue(mine)
    expect(await takeAlert('a', 'marina')).toEqual({ status: 'done', alerts: [mine] })
  })

  it('tells who took the alert first, even without a name', async () => {
    const hers = taken('a', 'paula')
    repository.takeAlert.mockResolvedValue(hers)
    repository.operatorName.mockResolvedValueOnce('Paula').mockRejectedValueOnce(new Error('offline'))
    expect(await takeAlert('a', 'marina')).toEqual({ status: 'taken', alert: hers, by: 'Paula' })
    expect(await takeAlert('a', 'marina')).toEqual({ status: 'taken', alert: hers, by: null })
  })

  it('says the alert changed when it already ended', async () => {
    repository.takeAlert.mockResolvedValue(alert('a', 'ended', 1, 1, 'marina'))
    expect(await takeAlert('a', 'marina')).toEqual({ status: 'changed' })
  })

  it('tells a situation that changed from a refused action and a lost connection', async () => {
    repository.finishCase
      .mockRejectedValueOnce({ code: 'PT409' })
      .mockRejectedValueOnce({ code: '23514' })
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
    expect(await finishCase('a', 'ended')).toEqual({ status: 'changed' })
    expect(await finishCase('a', 'ended')).toEqual({ status: 'refused' })
    expect(await finishCase('a', 'ended')).toEqual({ status: 'unavailable' })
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

describe('interruptionDuringAlert', () => {
  it('tells that the camera went offline, paused or unknown while its alert is open', () => {
    const open = [alert('a', 'acknowledged', 1)]
    expect(interruptionDuringAlert(point(false), open)).toBe('offline')
    expect(interruptionDuringAlert({ ...point(true), connection: 'paused' }, open)).toBe('paused')
    expect(interruptionDuringAlert({ ...point(true), connection: 'unknown' }, open)).toBe('unknown')
  })

  it('tells nothing while the camera is online, or when the connection is already its status', () => {
    expect(interruptionDuringAlert(point(true), [alert('a', 'new', 1)])).toBeUndefined()
    expect(interruptionDuringAlert(point(false), [])).toBeUndefined()
    expect(interruptionDuringAlert(point(false), [alert('a', 'pending_close', 1)])).toBeUndefined()
  })
})

describe('isPointIn', () => {
  it('finds a camera that went offline during an alert by the alert and by the connection', () => {
    const open = [alert('a', 'new', 1)]
    expect(isPointIn('new', point(false), open)).toBe(true)
    expect(isPointIn('offline', point(false), open)).toBe(true)
    expect(isPointIn('paused', point(false), open)).toBe(false)
  })

  it('keeps an online camera with an open alert under the alert only', () => {
    expect(isPointIn('new', point(true), [alert('a', 'new', 1)])).toBe(true)
    expect(isPointIn('online', point(true), [alert('a', 'new', 1)])).toBe(false)
  })
})
