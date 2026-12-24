import { describe, expect, it } from 'vitest'
import { sectionFromHash, sectionsFor } from '@/pages/monitoring-center/navigation'

describe('sectionsFor', () => {
  it('shows points and settings only to admins', () => {
    expect(sectionsFor('admin')).toEqual(['alerts', 'points', 'settings'])
    expect(sectionsFor('operator')).toEqual(['alerts'])
  })
})

describe('sectionFromHash', () => {
  it('opens the section in the address', () => {
    expect(sectionFromHash('#points', 'admin')).toBe('points')
    expect(sectionFromHash('#settings', 'admin')).toBe('settings')
  })

  it('falls back to the alerts', () => {
    expect(sectionFromHash('', 'admin')).toBe('alerts')
    expect(sectionFromHash('#unknown', 'admin')).toBe('alerts')
    expect(sectionFromHash('#settings', 'operator')).toBe('alerts')
  })
})
