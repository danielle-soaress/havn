import { afterEach, describe, expect, it, vi } from 'vitest'
import { adjustClock, clockChanged, currentTime, deviceTime, toServerTime } from '@/shared/lib/clock'

describe('clock', () => {
  afterEach(() => vi.useRealTimers())

  it('follows the time of the server when the clock of the device is wrong', () => {
    vi.useFakeTimers({ now: 100_000 })
    adjustClock(new Date(700_000), 98_000)
    expect(currentTime()).toEqual(new Date(701_000))
    expect(toServerTime(90_000)).toEqual(new Date(691_000))
  })

  it('stays on the time of the server when the system corrects the clock of the device', () => {
    vi.useFakeTimers({ now: 100_000 })
    adjustClock(new Date(700_000), deviceTime())
    vi.setSystemTime(700_000)
    vi.advanceTimersByTime(3_000)
    expect(currentTime()).toEqual(new Date(703_000))
  })

  it('notices that the clock of the device changed until the time is adjusted again', () => {
    vi.useFakeTimers({ now: 100_000 })
    adjustClock(new Date(700_000), deviceTime())
    vi.advanceTimersByTime(60_000)
    expect(clockChanged()).toBe(false)
    vi.setSystemTime(700_000)
    expect(clockChanged()).toBe(true)
    adjustClock(new Date(760_000), deviceTime())
    expect(clockChanged()).toBe(false)
  })
})
