import { describe, expect, it } from 'vitest'
import { sampleScene } from '@/pages/monitoring-center/config'

describe('sampleScene', () => {
  it('is on only when the address asks for it', () => {
    expect(sampleScene('')).toBeNull()
    expect(sampleScene('?chegada')).toBe('alone')
    expect(sampleScene('?chegada=durante')).toBe('during-another')
    expect(sampleScene('?chegada=varios')).toBe('many')
  })
})
