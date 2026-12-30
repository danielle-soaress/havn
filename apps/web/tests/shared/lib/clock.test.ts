import { afterEach, describe, expect, it, vi } from 'vitest'
import { adjustClock, currentTime, toServerTime } from '@/shared/lib/clock'

describe('clock', () => {
  afterEach(() => vi.useRealTimers())

  it('follows the time of the server when the clock of the device is wrong', () => {
    vi.useFakeTimers({ now: 100_000 })
    adjustClock(new Date(700_000), 98_000)
    expect(currentTime()).toEqual(new Date(701_000))
    expect(toServerTime(90_000)).toEqual(new Date(691_000))
  })
})
