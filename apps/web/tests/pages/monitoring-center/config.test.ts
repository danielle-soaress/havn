import { describe, expect, it } from 'vitest'
import { sampleArrival } from '@/pages/monitoring-center/config'

describe('sampleArrival', () => {
  it('is on only when the address asks for it', () => {
    expect(sampleArrival('')).toBeNull()
    expect(sampleArrival('?chegada')).toBe('alone')
    expect(sampleArrival('?chegada=durante')).toBe('during-another')
  })
})
