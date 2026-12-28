import type { Role } from '@/domain/memberships/memberships.ts'

export type Section = 'central' | 'points' | 'settings'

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
  return sectionsFor(role).find((section) => hash === `#${section}`) ?? 'central'
}
