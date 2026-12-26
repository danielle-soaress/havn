export type Section = 'alerts' | 'points' | 'settings'
export type Role = 'admin' | 'operator'

const SECTIONS_BY_ROLE: Record<Role, Section[]> = {
  admin: ['alerts', 'points', 'settings'],
  operator: ['alerts'],
}

export function sectionsFor(role: Role): Section[] {
  return SECTIONS_BY_ROLE[role]
}

export function alertHash(alertId: string): string {
  return `#alerts/${alertId}`
}

export function alertIdFromHash(hash: string): string | null {
  return hash.startsWith(alertHash('')) ? hash.slice(alertHash('').length) || null : null
}

export function sectionFromHash(hash: string, role: Role): Section {
  return sectionsFor(role).find((section) => hash === `#${section}`) ?? 'alerts'
}
