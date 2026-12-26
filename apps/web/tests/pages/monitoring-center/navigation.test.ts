import { describe, expect, it } from 'vitest'
import { alertHash, alertIdFromHash, sectionFromHash, sectionsFor } from '@/pages/monitoring-center/navigation'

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

describe('alertIdFromHash', () => {
  it('finds the alert in the address, which stays in the alerts section', () => {
    expect(alertIdFromHash(alertHash('alert-1'))).toBe('alert-1')
    expect(sectionFromHash(alertHash('alert-1'), 'admin')).toBe('alerts')
  })

  it('finds none in the address of a section', () => {
    expect(alertIdFromHash('#alerts')).toBeNull()
    expect(alertIdFromHash('#alerts/')).toBeNull()
    expect(alertIdFromHash('')).toBeNull()
  })
})
