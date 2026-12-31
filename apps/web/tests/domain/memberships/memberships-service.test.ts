import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as membershipsRepository from '@/domain/memberships/memberships-repository'
import { addOperator, canRemove, inNameOrder, removeOperator } from '@/domain/memberships/memberships-service'
import type { Membership } from '@/domain/memberships/memberships'

vi.mock('@/domain/memberships/memberships-repository')

const ana: Membership = {
  userId: 'ana',
  name: 'Ana',
  email: 'ana@example.com',
  role: 'admin',
  awaitingFirstAccess: false,
}

beforeEach(() => vi.resetAllMocks())

describe('canRemove', () => {
  it('lets an admin remove only operators', () => {
    expect(canRemove({ ...ana, role: 'operator' })).toBe(true)
    expect(canRemove(ana)).toBe(false)
  })
})

describe('addOperator', () => {
  it('ignores spaces and capital letters around what the admin typed', async () => {
    const access = { operator: ana, temporaryPassword: 'secret' }
    vi.mocked(membershipsRepository.addOperator).mockResolvedValue(access)
    expect(await addOperator({ name: ' Ana ', email: ' Ana@Example.com ' })).toBe(access)
    expect(membershipsRepository.addOperator).toHaveBeenCalledExactlyOnceWith({ name: 'Ana', email: 'ana@example.com' })
  })

  it('answers when the server cannot be reached', async () => {
    vi.mocked(membershipsRepository.addOperator).mockRejectedValue(new Error('offline'))
    expect(await addOperator({ name: 'Ana', email: 'ana@example.com' })).toBe('unavailable')
  })
})

describe('inNameOrder', () => {
  it('follows the alphabet, whatever the accents and capital letters', () => {
    const names = ['Érica', 'bia', 'Zeca', 'Ana'].map((name) => ({ ...ana, name }))
    expect(inNameOrder(names).map(({ name }) => name)).toEqual(['Ana', 'bia', 'Érica', 'Zeca'])
  })
})

describe('removeOperator', () => {
  it('removes the operator', async () => {
    expect(await removeOperator('bia')).toBe(true)
    expect(membershipsRepository.removeOperator).toHaveBeenCalledExactlyOnceWith('bia')
  })

  it.each([
    ['another admin already removed them', 'PT404', true],
    ['the database refuses', '42501', false],
    ['there is no connection', '', false],
  ])('answers when %s', async (_reason, code, removed) => {
    vi.mocked(membershipsRepository.removeOperator).mockRejectedValue({ code })
    expect(await removeOperator('bia')).toBe(removed)
  })
})
