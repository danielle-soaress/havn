import * as membershipsRepository from './memberships-repository.ts'
import type { Membership, NewMembership } from './memberships.ts'

const plainEmail = (email: string) => email.trim().toLowerCase()

export function isEmailTaken(email: string, memberships: Membership[]): boolean {
  return memberships.some((membership) => plainEmail(membership.email) === plainEmail(email))
}

export function canRemove(membership: Membership, userId: string): boolean {
  return membership.id !== userId
}

export function loadMemberships(): Promise<Membership[]> {
  return membershipsRepository.loadMemberships()
}

export function addMembership({ name, email, role }: NewMembership): Promise<Membership> {
  return membershipsRepository.addMembership({ name: name.trim(), email: plainEmail(email), role })
}

export function removeMembership(id: string): Promise<void> {
  return membershipsRepository.removeMembership(id)
}
