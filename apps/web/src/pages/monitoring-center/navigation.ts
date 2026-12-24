export type Section = 'alerts' | 'points' | 'settings'
export type Role = 'admin' | 'operator'

const SECTIONS_BY_ROLE: Record<Role, Section[]> = {
  admin: ['alerts', 'points', 'settings'],
  operator: ['alerts'],
}

export function sectionsFor(role: Role): Section[] {
  return SECTIONS_BY_ROLE[role]
}

/** The section in the address's hash, or the alerts when the role cannot open it. */
export function sectionFromHash(hash: string, role: Role): Section {
  return sectionsFor(role).find((section) => hash === `#${section}`) ?? 'alerts'
}
