import { describe, expect, it } from 'vitest'
import { wantsTestMode } from '@/pages/node/config'

describe('wantsTestMode', () => {
  it('is on only when the address asks for it', () => {
    expect(wantsTestMode('?teste')).toBe(true)
    expect(wantsTestMode('?foo=1&teste')).toBe(true)
    expect(wantsTestMode('')).toBe(false)
    expect(wantsTestMode('?test')).toBe(false)
  })
})
