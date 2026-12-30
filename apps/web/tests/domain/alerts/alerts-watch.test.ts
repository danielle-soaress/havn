import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as alertsRepository from '@/domain/alerts/alerts-repository'
import { watchAlerts, watchDetails } from '@/domain/alerts/alerts-service'
import type { Alert, AlertDetails } from '@/domain/alerts/alerts'

vi.mock('@/domain/alerts/alerts-repository')

const repository = vi.mocked(alertsRepository)
const alert = (id: string, changes: Partial<Alert> = {}): Alert => ({
  id,
  pointId: 'point',
  status: 'new',
  assignedTo: null,
  caseId: null,
  detectedAt: new Date(0),
  createdAt: new Date(0),
  waitingSince: new Date(0),
  unitNotifiedAt: null,
  orgNotifiedAt: null,
  assignedAt: null,
  helpCalledAt: null,
  confirmedAt: null,
  fromOtherUnit: false,
  ...changes,
})

describe('watchAlerts', () => {
  let change = () => {}
  const unsubscribe = vi.fn()
  const received = vi.fn(async (_alerts: Alert[]) => {})
  const connection = vi.fn()

  beforeEach(() => {
    vi.useFakeTimers()
    vi.resetAllMocks()
    repository.loadAlerts.mockResolvedValue([alert('a')])
    repository.syncClock.mockResolvedValue()
    repository.subscribeToAlerts.mockImplementation((callback) => {
      change = callback
      return unsubscribe
    })
  })
  afterEach(() => vi.useRealTimers())

  it('loads the alerts again when something changes', async () => {
    const { stop } = watchAlerts(received, connection)
    change()
    await vi.advanceTimersByTimeAsync(0)
    expect(received).toHaveBeenCalledExactlyOnceWith([alert('a')], expect.any(Function))
    stop()
  })

  it('loads once more when something changes during a load', async () => {
    let finishFirst = (_alerts: Alert[]) => {}
    repository.loadAlerts.mockReturnValueOnce(new Promise((resolve) => (finishFirst = resolve)))
    repository.loadAlerts.mockResolvedValueOnce([alert('a'), alert('b')])
    const { stop } = watchAlerts(received, connection)
    change()
    change()
    change()
    finishFirst([alert('a')])
    await vi.advanceTimersByTimeAsync(0)
    expect(repository.loadAlerts).toHaveBeenCalledTimes(2)
    expect(received).toHaveBeenLastCalledWith([alert('a'), alert('b')], expect.any(Function))
    stop()
  })

  it('checks every 30 s even without a notice, and recovers from a failed load', async () => {
    repository.loadAlerts.mockRejectedValueOnce(new Error('offline'))
    const { stop } = watchAlerts(received, connection)
    await vi.advanceTimersByTimeAsync(30_000)
    expect(received).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(5_000)
    expect(received).toHaveBeenCalledOnce()
    expect(connection).not.toHaveBeenCalledWith(false)
    stop()
  })

  it('tells that there is no connection when it fails twice, and when it is back', async () => {
    repository.loadAlerts.mockRejectedValue(new TypeError('Failed to fetch'))
    const { stop } = watchAlerts(received, connection)
    change()
    await vi.advanceTimersByTimeAsync(4_000)
    expect(connection).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1_000)
    expect(connection).toHaveBeenLastCalledWith(false)

    repository.loadAlerts.mockResolvedValue([alert('a')])
    await vi.advanceTimersByTimeAsync(5_000)
    expect(connection).toHaveBeenLastCalledWith(true)
    expect(received).toHaveBeenCalledExactlyOnceWith([alert('a')], expect.any(Function))
    stop()
  })

  it('ignores a list loaded before an action ended, and loads again after it', async () => {
    let finishLoad = (_alerts: Alert[]) => {}
    let finishAction = () => {}
    repository.loadAlerts.mockReturnValueOnce(new Promise((resolve) => (finishLoad = resolve)))
    const { stop, during } = watchAlerts(received, connection)
    change()
    const action = during(() => new Promise<void>((resolve) => (finishAction = resolve)))
    finishLoad([alert('before')])
    await vi.advanceTimersByTimeAsync(0)
    expect(received).not.toHaveBeenCalled()
    finishAction()
    await action
    await vi.advanceTimersByTimeAsync(0)
    expect(received).toHaveBeenCalledExactlyOnceWith([alert('a')], expect.any(Function))
    stop()
  })

  it('stops when the center closes', async () => {
    watchAlerts(received, connection).stop()
    change()
    await vi.advanceTimersByTimeAsync(60_000)
    expect(unsubscribe).toHaveBeenCalledOnce()
    expect(received).not.toHaveBeenCalled()
  })

  it('does not try again after the center closes during a load', async () => {
    let fail = (_error: Error) => {}
    repository.loadAlerts.mockReturnValueOnce(new Promise((_, reject) => (fail = reject)))
    const { stop } = watchAlerts(received, connection)
    change()
    stop()
    fail(new TypeError('Failed to fetch'))
    await vi.advanceTimersByTimeAsync(60_000)
    expect(repository.loadAlerts).toHaveBeenCalledOnce()
    expect(connection).not.toHaveBeenCalled()
  })
})

describe('watchDetails', () => {
  it('releases the images when the alert closes', async () => {
    const release = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    const details: AlertDetails = { snapshots: [], events: [], gps: null, previous: [] }
    const received = vi.fn()
    repository.loadDetails.mockImplementation(async (_id, images) => {
      images.set('path', 'blob:image')
      return details
    })
    repository.subscribeToDetails.mockImplementation((_id, callback) => {
      callback()
      return () => {}
    })
    const stop = watchDetails('a', received)
    await vi.waitFor(() => expect(received).toHaveBeenCalled())
    expect(release).not.toHaveBeenCalled()
    stop()
    expect(release).toHaveBeenCalledExactlyOnceWith('blob:image')
  })
})
