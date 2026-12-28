import { describe, expect, it } from 'vitest'
import { sampleDemo, sampleOptions } from '@/pages/monitoring-center/config'

describe('sampleOptions', () => {
  it('picks a scene only when the address asks for it', () => {
    const sceneOf = (search: string) => sampleOptions(search).scene
    expect(sceneOf('')).toBeNull()
    expect(sceneOf('?chegada')).toBe('alone')
    expect(sceneOf('?chegada=durante')).toBe('during-another')
    expect(sceneOf('?chegada=varios')).toBe('many')
    expect(sceneOf('?chegada=assumido')).toBe('taken-first')
    expect(sceneOf('?chegada=outra-unidade')).toBe('other-unit')
  })

  it('speeds up the clock up to 60 times', () => {
    const paceOf = (search: string) => sampleOptions(search).pace
    expect(paceOf('')).toBe(1)
    expect(paceOf('?ritmo=20')).toBe(20)
    expect(paceOf('?ritmo=500')).toBe(1)
    expect(paceOf('?ritmo=rápido')).toBe(1)
  })
})

describe('sampleDemo', () => {
  it('is on only when the address asks for it', () => {
    expect(sampleDemo('')).toBe(false)
    expect(sampleDemo('?conta=outra')).toBe(false)
    expect(sampleDemo('?conta=demonstracao')).toBe(true)
  })
})
