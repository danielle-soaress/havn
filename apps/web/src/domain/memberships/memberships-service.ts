import * as membershipsRepository from './memberships-repository.ts'
import type { AddOperatorResult, Membership, NewOperator } from './memberships.ts'

const ALREADY_REMOVED = 'PT404'

export function canRemove({ role }: Membership): boolean {
  return role === 'operator'
}

export function loadMemberships(): Promise<Membership[]> {
  return membershipsRepository.loadMemberships()
}

export async function addOperator({ name, email }: NewOperator): Promise<AddOperatorResult> {
  try {
    return await membershipsRepository.addOperator({ name: name.trim(), email: email.trim().toLowerCase() })
  } catch {
    return 'unavailable'
  }
}

export function inNameOrder(memberships: Membership[]): Membership[] {
  return memberships.toSorted((one, other) => one.name.localeCompare(other.name))
}

export async function removeOperator(userId: string): Promise<boolean> {
  try {
    await membershipsRepository.removeOperator(userId)
    return true
  } catch (error) {
    return (error as { code?: string } | null)?.code === ALREADY_REMOVED
  }
}
