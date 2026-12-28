import { describe, expect, it } from 'vitest'
import {
  addMembership,
  canRemove,
  isEmailTaken,
  loadMemberships,
  removeMembership,
} from '@/domain/memberships/memberships-service'
import type { Membership } from '@/domain/memberships/memberships'

const ana: Membership = { id: 'ana', name: 'Ana', email: 'ana@example.com', role: 'admin' }

describe('isEmailTaken', () => {
  it('ignores case and spaces', () => {
    expect(isEmailTaken(' Ana@Example.com ', [ana])).toBe(true)
    expect(isEmailTaken('bia@example.com', [ana])).toBe(false)
  })
})

describe('canRemove', () => {
  it('keeps people from removing themselves', () => {
    expect(canRemove(ana, 'ana')).toBe(false)
    expect(canRemove(ana, 'bia')).toBe(true)
  })
})

describe('adding and removing', () => {
  it('changes the list', async () => {
    const before = await loadMemberships()
    const added = await addMembership({ name: ' Bia ', email: ' Bia@Example.com', role: 'operator' })
    expect(added).toMatchObject({ name: 'Bia', email: 'bia@example.com', role: 'operator' })
    expect(await loadMemberships()).toEqual([...before, added])

    await removeMembership(added.id)
    expect(await loadMemberships()).toEqual(before)
  })
})
