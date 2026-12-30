import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { CapturedSnapshot } from '@/domain/detection/snapshot'
import * as signalsRepository from '@/domain/signals/signals-repository'
import { answerSnapshotRequests, deliverUnsentSignals, watchForSignals } from '@/domain/signals/signals-service'

vi.mock('@/domain/signals/signals-repository')
vi.mock('@/domain/device/device-service', () => ({ pointAccess: async () => ({ orgId: 'org', session: 'current' }) }))

const repository = vi.mocked(signalsRepository)
const handBox = { x: 0.1, y: 0.2, w: 0.3, h: 0.4 }
const capture = vi.fn(async (): Promise<CapturedSnapshot | null> => ({ image: new Blob(), hash: 'hash', capturedAt: Date.now() }))
const secondsOf = (snapshots: CapturedSnapshot[]) => snapshots.map(({ capturedAt }) => capturedAt / 1000)

beforeEach(() => {
  vi.useFakeTimers({ now: 0 })
  vi.resetAllMocks()
  capture.mockImplementation(async () => ({ image: new Blob(), hash: 'hash', capturedAt: Date.now() }))
  repository.submitSignal.mockResolvedValue()
  repository.addSnapshot.mockResolvedValue()
  repository.sendRequestedSnapshot.mockResolvedValue()
  vi.stubGlobal('window', new EventTarget())
})
afterEach(async () => {
  const finished = deliverUnsentSignals(null)
  await vi.advanceTimersByTimeAsync(5_000)
  await finished
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('watchForSignals', () => {
  it('sends the image of the signal first, then two from before and two from after', async () => {
    const watch = watchForSignals('front', capture, () => null)
    await vi.advanceTimersByTimeAsync(10_000)
    watch.confirm(handBox, 'standard', '0.2.0')
    await vi.advanceTimersByTimeAsync(0)
    expect(repository.submitSignal).toHaveBeenCalledOnce()
    const [folder, signal, first] = repository.submitSignal.mock.calls[0]
    expect(folder).toEqual({ orgId: 'org', pointId: 'front', session: 'current' })
    expect(signal).toMatchObject({ detectedAt: 10_000, handBox, preset: 'standard', rulesVersion: '0.2.0', position: null })
    expect(first.capturedAt).toBe(10_000)

    await vi.advanceTimersByTimeAsync(4_000)
    const added = repository.addSnapshot.mock.calls
    expect(added.map(([, signalId]) => signalId)).toEqual(Array(4).fill(signal.id))
    expect(added.map(([, , number]) => number)).toEqual([2, 3, 4, 5])
    expect(secondsOf(added.map(([, , , snapshot]) => snapshot))).toEqual([8, 6, 12, 14])
    watch.stop()
  })

  it('sends a signal repeated in the middle of the images with only its own image', async () => {
    const watch = watchForSignals('front', capture, () => null)
    await vi.advanceTimersByTimeAsync(5_000)
    watch.confirm(handBox, 'standard', '0.2.0')
    await vi.advanceTimersByTimeAsync(1_000)
    watch.confirm(handBox, 'standard', '0.2.0')
    await vi.advanceTimersByTimeAsync(5_000)
    const [first, repeated] = repository.submitSignal.mock.calls.map(([, signal]) => signal.id)
    expect(repeated).not.toBe(first)
    expect(repository.addSnapshot.mock.calls.every(([, signalId]) => signalId === first)).toBe(true)
    watch.stop()
  })

  it('sends the time of the signal even when the system corrects the clock of the device', async () => {
    const watch = watchForSignals('front', capture, () => null)
    await vi.advanceTimersByTimeAsync(10_000)
    vi.setSystemTime(600_000)
    watch.confirm(handBox, 'standard', '0.2.0')
    await vi.advanceTimersByTimeAsync(0)
    expect(repository.submitSignal.mock.calls[0][1].detectedAt).toBe(10_000)
    watch.stop()
  })

  it('keeps trying with the same signal until the internet returns', async () => {
    repository.submitSignal.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    const watch = watchForSignals('front', capture, () => null)
    watch.confirm(handBox, 'standard', '0.2.0')
    await vi.advanceTimersByTimeAsync(0)
    expect(repository.submitSignal).toHaveBeenCalledTimes(1)
    window.dispatchEvent(new Event('online'))
    await vi.advanceTimersByTimeAsync(0)
    const [first, second] = repository.submitSignal.mock.calls
    expect(second[1]).toBe(first[1])
    watch.stop()
  })

  it('waits longer after each failure, up to a minute', async () => {
    repository.submitSignal.mockRejectedValue(new TypeError('Failed to fetch'))
    const watch = watchForSignals('front', capture, () => null)
    watch.confirm(handBox, 'standard', '0.2.0')
    await vi.advanceTimersByTimeAsync(2_000)
    expect(repository.submitSignal).toHaveBeenCalledTimes(2)
    await vi.advanceTimersByTimeAsync(600_000)
    const tries = repository.submitSignal.mock.calls.length
    expect(tries).toBeGreaterThan(12)
    expect(tries).toBeLessThan(22)
    watch.stop()
  })

  it.each([
    ['refuses the signal', '23514'],
    ['says that the demo account used its alerts for today', 'PT403'],
  ])('stops trying when the server %s', async (_, code) => {
    repository.submitSignal.mockRejectedValue({ code })
    const watch = watchForSignals('front', capture, () => null)
    watch.confirm(handBox, 'standard', '0.2.0')
    await vi.advanceTimersByTimeAsync(120_000)
    expect(repository.submitSignal).toHaveBeenCalledTimes(1)
    expect(repository.addSnapshot).not.toHaveBeenCalled()
    watch.stop()
  })

  describe('when a new credential replaces the device', () => {
    const previous = { orgId: 'org', session: 'previous' as never }
    const offline = new TypeError('Failed to fetch')

    async function keepSignalWithoutInternet() {
      repository.submitSignal.mockRejectedValueOnce(offline)
      const watch = watchForSignals('front', capture, () => null)
      watch.confirm(handBox, 'standard', '0.2.0')
      await vi.advanceTimersByTimeAsync(0)
      watch.stop()
    }

    it('delivers at once the signal that it kept, with all its images', async () => {
      await keepSignalWithoutInternet()
      const delivered = deliverUnsentSignals(previous)
      await vi.advanceTimersByTimeAsync(4_000)
      await delivered
      const [[, first], [folder, second]] = repository.submitSignal.mock.calls
      expect(second).toBe(first)
      expect(folder).toEqual({ ...previous, pointId: 'front' })
      expect(repository.addSnapshot.mock.calls.map(([to]) => to.session)).toEqual(['previous', 'previous'])
    })

    it('never sends it as the camera that the device connects to next', async () => {
      await keepSignalWithoutInternet()
      repository.submitSignal.mockRejectedValueOnce(offline)
      const delivered = deliverUnsentSignals(previous)
      const next = watchForSignals('rear', capture, () => null)
      next.confirm(handBox, 'standard', '0.2.0')
      await vi.advanceTimersByTimeAsync(10_000)
      next.stop()
      await delivered
      const sentTo = repository.submitSignal.mock.calls.map(([{ pointId, session }]) => `${pointId} ${session as unknown as string}`)
      expect(new Set(sentTo.slice(1))).toEqual(new Set(['front previous', 'rear current']))
    })

    it.each([
      ['its alert', { code: '42501' }],
      ['its image', { statusCode: '403' }],
    ])('gives up when the server no longer accepts %s', async (_, refusal) => {
      await keepSignalWithoutInternet()
      repository.submitSignal.mockRejectedValue(refusal)
      const delivered = deliverUnsentSignals(previous)
      await vi.advanceTimersByTimeAsync(120_000)
      await delivered
      expect(repository.submitSignal).toHaveBeenCalledTimes(2)
    })

    it('keeps trying while it does not know that it was replaced', async () => {
      repository.submitSignal.mockRejectedValue({ code: '42501' })
      const watch = watchForSignals('front', capture, () => null)
      watch.confirm(handBox, 'standard', '0.2.0')
      await vi.advanceTimersByTimeAsync(10_000)
      expect(repository.submitSignal.mock.calls.length).toBeGreaterThan(1)
      watch.stop()
    })
  })
})

describe('answerSnapshotRequests', () => {
  it('answers each request once, with an image taken now', async () => {
    let arrive = () => {}
    repository.subscribeToSnapshotRequests.mockImplementation((callback) => {
      arrive = callback
      return () => {}
    })
    repository.loadSnapshotRequests.mockResolvedValue(['request'])
    answerSnapshotRequests('front', capture)
    arrive()
    arrive()
    await vi.advanceTimersByTimeAsync(0)
    expect(repository.sendRequestedSnapshot).toHaveBeenCalledExactlyOnceWith(
      { orgId: 'org', pointId: 'front', session: 'current' },
      'request',
      expect.objectContaining({ capturedAt: 0 }),
    )
  })
})
