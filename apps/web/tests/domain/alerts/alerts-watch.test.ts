import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as alertsRepository from '@/domain/alerts/alerts-repository'
import { mergeReceived, watchAlerts } from '@/domain/alerts/alerts-service'
import type { Alert } from '@/domain/alerts/alerts'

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
  const stopListening = vi.fn()
  const received = vi.fn(async (_alerts: Alert[]) => {})

  beforeEach(() => {
    vi.useFakeTimers()
    vi.resetAllMocks()
    repository.loadAlerts.mockResolvedValue([alert('a')])
    repository.onAlertsChange.mockImplementation((callback) => {
      change = callback
      return stopListening
    })
  })
  afterEach(() => vi.useRealTimers())

  it('loads the alerts again when something changes', async () => {
    const stop = watchAlerts(received)
    change()
    await vi.advanceTimersByTimeAsync(0)
    expect(received).toHaveBeenCalledExactlyOnceWith([alert('a')])
    stop()
  })

  it('loads once more when something changes during a load', async () => {
    let finishFirst = (_alerts: Alert[]) => {}
    repository.loadAlerts.mockReturnValueOnce(new Promise((resolve) => (finishFirst = resolve)))
    repository.loadAlerts.mockResolvedValueOnce([alert('a'), alert('b')])
    const stop = watchAlerts(received)
    change()
    change()
    change()
    finishFirst([alert('a')])
    await vi.advanceTimersByTimeAsync(0)
    expect(repository.loadAlerts).toHaveBeenCalledTimes(2)
    expect(received).toHaveBeenLastCalledWith([alert('a'), alert('b')])
    stop()
  })

  it('checks every 30 s even without a notice, and recovers from a failed load', async () => {
    repository.loadAlerts.mockRejectedValueOnce(new Error('offline'))
    const stop = watchAlerts(received)
    await vi.advanceTimersByTimeAsync(30_000)
    expect(received).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(30_000)
    expect(received).toHaveBeenCalledOnce()
    stop()
  })

  it('stops when the center closes', async () => {
    watchAlerts(received)()
    change()
    await vi.advanceTimersByTimeAsync(60_000)
    expect(stopListening).toHaveBeenCalledOnce()
    expect(received).not.toHaveBeenCalled()
  })
})

describe('mergeReceived', () => {
  it('keeps what is on the screen until the alert changes in the database', () => {
    const shown = [alert('a', { status: 'acknowledged' })]
    expect(mergeReceived(shown, [alert('a')], [alert('a')])).toEqual(shown)
    const ended = [alert('a', { status: 'ended' })]
    expect(mergeReceived(shown, [alert('a')], ended)).toEqual(ended)
  })

  it('adds the alerts that arrived and drops the ones out of sight', () => {
    expect(mergeReceived([alert('a')], [alert('a')], [alert('b')])).toEqual([alert('b')])
  })
})
