import type { SignedInUser } from '@/domain/accounts/accounts.ts'
import * as pinRepository from './pin-repository.ts'
import type { CreatePinResult } from './pin.ts'

export const PIN_LENGTH = 6

const SEQUENCES = ['01234567890', '09876543210']

const failures: Record<string, CreatePinResult> = {
  PT422: 'easy-pin',
  PT409: 'already-created',
}

export function isEasyPin(pin: string): boolean {
  return new Set(pin).size === 1 || SEQUENCES.some((sequence) => sequence.includes(pin))
}

export async function needsPin(user: SignedInUser): Promise<boolean> {
  return user.role === 'admin' && !(await pinRepository.hasPin())
}

export async function createPin(pin: string): Promise<CreatePinResult> {
  if (isEasyPin(pin)) return 'easy-pin'
  try {
    await pinRepository.createPin(pin)
    return 'created'
  } catch (error) {
    return failures[(error as { code?: string }).code ?? ''] ?? 'unavailable'
  }
}
