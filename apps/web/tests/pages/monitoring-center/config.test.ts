import { describe, expect, it } from 'vitest'
import { wantsSampleArrival } from '@/pages/monitoring-center/config'

describe('wantsSampleArrival', () => {
  it('is on only when the address asks for it', () => {
    expect(wantsSampleArrival('?chegada')).toBe(true)
    expect(wantsSampleArrival('')).toBe(false)
  })
})
