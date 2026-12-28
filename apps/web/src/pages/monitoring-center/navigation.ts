import type { Role } from '@/domain/memberships/memberships.ts'

export type Section = 'central' | 'points' | 'settings'
export type SettingsTab = 'organization' | 'alerts' | 'operators'

export const SETTINGS_TABS: SettingsTab[] = ['organization', 'alerts', 'operators']

const SECTIONS_BY_ROLE: Record<Role, Section[]> = {
  admin: ['central', 'points', 'settings'],
  operator: ['central'],
}

export function sectionsFor(role: Role): Section[] {
  return SECTIONS_BY_ROLE[role]
}

export function alertHash(alertId: string): string {
  return `#central/${alertId}`
}

export function alertIdFromHash(hash: string): string | null {
  return hash.startsWith(alertHash('')) ? hash.slice(alertHash('').length) || null : null
}

export function sectionFromHash(hash: string, role: Role): Section {
  return sectionsFor(role).find((section) => hash === `#${section}` || hash.startsWith(`#${section}/`)) ?? 'central'
}

export function settingsHash(tab: SettingsTab): string {
  return `#settings/${tab}`
}

export function settingsTabFromHash(hash: string): SettingsTab {
  return SETTINGS_TABS.find((tab) => hash === settingsHash(tab)) ?? 'organization'
}
