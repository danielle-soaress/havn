import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { withTimeToRead } from '@/shared/lib/withTimeToRead'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('withTimeToRead', () => {
  it('waits for the reading time when the request finishes first', async () => {
    const finished = vi.fn()
    withTimeToRead(Promise.resolve('created'), 6000).then(finished)

    await vi.advanceTimersByTimeAsync(5999)
    expect(finished).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(1)
    expect(finished).toHaveBeenCalledWith('created')
  })

  it('waits for the request when it takes longer than the reading time', async () => {
    const finished = vi.fn()
    const request = new Promise((resolve) => setTimeout(() => resolve('created'), 9000))
    withTimeToRead(request, 6000).then(finished)

    await vi.advanceTimersByTimeAsync(8999)
    expect(finished).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(1)
    expect(finished).toHaveBeenCalledWith('created')
  })

  it('does not hold back a request that failed', async () => {
    await expect(withTimeToRead(Promise.reject(new Error('offline')), 6000)).rejects.toThrow('offline')
  })

  it('does not hold back an answer that says it failed', async () => {
    const answer = withTimeToRead(Promise.resolve('unavailable'), 6000, (result) => result === 'unavailable')
    await expect(answer).resolves.toBe('unavailable')
  })
})
