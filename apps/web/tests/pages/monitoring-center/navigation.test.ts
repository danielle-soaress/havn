import { describe, expect, it } from 'vitest'
import {
  alertHash,
  alertIdFromHash,
  sectionFromHash,
  sectionsFor,
  SETTINGS_TABS,
  settingsHash,
  settingsTabFromHash,
} from '@/pages/monitoring-center/navigation'

describe('sectionsFor', () => {
  it('shows points and settings only to admins', () => {
    expect(sectionsFor('admin')).toEqual(['central', 'points', 'settings'])
    expect(sectionsFor('operator')).toEqual(['central'])
  })
})

describe('sectionFromHash', () => {
  it('opens the section in the address', () => {
    expect(sectionFromHash('#points', 'admin')).toBe('points')
    expect(sectionFromHash('#settings', 'admin')).toBe('settings')
  })

  it('falls back to the alerts', () => {
    expect(sectionFromHash('', 'admin')).toBe('central')
    expect(sectionFromHash('#unknown', 'admin')).toBe('central')
    expect(sectionFromHash('#settings', 'operator')).toBe('central')
  })
})

describe('alertIdFromHash', () => {
  it('finds the alert in the address, which stays in the alerts section', () => {
    expect(alertIdFromHash(alertHash('alert-1'))).toBe('alert-1')
    expect(sectionFromHash(alertHash('alert-1'), 'admin')).toBe('central')
  })

  it('finds none in the address of a section', () => {
    expect(alertIdFromHash('#central')).toBeNull()
    expect(alertIdFromHash('#central/')).toBeNull()
    expect(alertIdFromHash('')).toBeNull()
  })
})

describe('settingsTabFromHash', () => {
  it.each(SETTINGS_TABS)('opens %s inside the settings section', (tab) => {
    expect(settingsTabFromHash(settingsHash(tab))).toBe(tab)
    expect(sectionFromHash(settingsHash(tab), 'admin')).toBe('settings')
    expect(sectionFromHash(settingsHash(tab), 'operator')).toBe('central')
  })

  it('falls back to the organization', () => {
    expect(settingsTabFromHash('#settings')).toBe('organization')
    expect(settingsTabFromHash('#settings/unknown')).toBe('organization')
  })
})
