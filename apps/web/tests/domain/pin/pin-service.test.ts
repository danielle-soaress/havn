import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { SignedInUser } from '@/domain/accounts/accounts'
import * as pinRepository from '@/domain/pin/pin-repository'
import { createPin, isEasyPin, needsPin } from '@/domain/pin/pin-service'

vi.mock('@/domain/pin/pin-repository')

const admin: SignedInUser = { id: 'ana', name: 'Ana', role: 'admin', unitIds: [null] }

beforeEach(() => vi.resetAllMocks())

describe('isEasyPin', () => {
  it.each(['777777', '123456', '012345', '987654', '567890'])('refuses %s', (pin) => {
    expect(isEasyPin(pin)).toBe(true)
  })

  it('accepts a PIN that is hard to guess', () => {
    expect(isEasyPin('274913')).toBe(false)
  })
})

describe('needsPin', () => {
  it('asks an admin who has none', async () => {
    vi.mocked(pinRepository.hasPin).mockResolvedValue(false)
    expect(await needsPin(admin)).toBe(true)
  })

  it('does not ask an admin who already has one', async () => {
    vi.mocked(pinRepository.hasPin).mockResolvedValue(true)
    expect(await needsPin(admin)).toBe(false)
  })

  it('never asks an operator', async () => {
    expect(await needsPin({ ...admin, role: 'operator' })).toBe(false)
    expect(pinRepository.hasPin).not.toHaveBeenCalled()
  })
})

describe('createPin', () => {
  it('creates the PIN', async () => {
    expect(await createPin('274913')).toBe('created')
    expect(pinRepository.createPin).toHaveBeenCalledWith('274913')
  })

  it('does not send an easy PIN', async () => {
    expect(await createPin('123456')).toBe('easy-pin')
    expect(pinRepository.createPin).not.toHaveBeenCalled()
  })

  it.each([
    ['PT422', 'easy-pin'],
    ['PT409', 'already-created'],
    ['', 'unavailable'],
  ])('explains the refusal %s', async (code, result) => {
    vi.mocked(pinRepository.createPin).mockRejectedValue({ code })
    expect(await createPin('274913')).toBe(result)
  })
})
