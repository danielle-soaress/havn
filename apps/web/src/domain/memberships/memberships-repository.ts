import { mockMemberships } from './memberships-mock.ts'
import type { Membership, NewMembership } from './memberships.ts'

export async function loadMemberships(): Promise<Membership[]> {
  return [...mockMemberships]
}

export async function addMembership(membership: NewMembership): Promise<Membership> {
  const added = { ...membership, id: membership.email }
  mockMemberships.push(added)
  return added
}

export async function removeMembership(id: string): Promise<void> {
  const index = mockMemberships.findIndex((membership) => membership.id === id)
  if (index >= 0) mockMemberships.splice(index, 1)
}
