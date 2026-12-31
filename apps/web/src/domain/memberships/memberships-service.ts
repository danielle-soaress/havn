import * as membershipsRepository from './memberships-repository.ts'
import type { Membership } from './memberships.ts'

const ALREADY_REMOVED = 'PT404'

export function canRemove({ role }: Membership): boolean {
  return role === 'operator'
}

export function loadMemberships(): Promise<Membership[]> {
  return membershipsRepository.loadMemberships()
}

export async function removeOperator(userId: string): Promise<boolean> {
  try {
    await membershipsRepository.removeOperator(userId)
    return true
  } catch (error) {
    return (error as { code?: string } | null)?.code === ALREADY_REMOVED
  }
}
