import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as membershipsRepository from '@/domain/memberships/memberships-repository'
import { canRemove, removeOperator } from '@/domain/memberships/memberships-service'
import type { Membership } from '@/domain/memberships/memberships'

vi.mock('@/domain/memberships/memberships-repository')

const ana: Membership = { userId: 'ana', name: 'Ana', email: 'ana@example.com', role: 'admin' }

beforeEach(() => vi.resetAllMocks())

describe('canRemove', () => {
  it('lets an admin remove only operators', () => {
    expect(canRemove({ ...ana, role: 'operator' })).toBe(true)
    expect(canRemove(ana)).toBe(false)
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
