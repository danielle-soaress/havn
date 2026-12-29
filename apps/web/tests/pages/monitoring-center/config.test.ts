import { describe, expect, it } from 'vitest'
import { sampleDemo } from '@/pages/monitoring-center/config'

describe('sampleDemo', () => {
  it('is on only when the address asks for it', () => {
    expect(sampleDemo('')).toBe(false)
    expect(sampleDemo('?conta=outra')).toBe(false)
    expect(sampleDemo('?conta=demonstracao')).toBe(true)
  })
})
