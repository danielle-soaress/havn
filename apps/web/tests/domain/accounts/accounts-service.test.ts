import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as accountsRepository from '@/domain/accounts/accounts-repository'
import { createDemoAccount, requestOrganization, signIn } from '@/domain/accounts/accounts-service'

vi.mock('@/domain/accounts/accounts-repository')

const repository = vi.mocked(accountsRepository)
const credentials = { email: ' marina@example.com ', password: ' with spaces ' }

beforeEach(() => {
  vi.resetAllMocks()
  repository.signIn.mockResolvedValue('signed-in')
  repository.loadSignedInUser.mockResolvedValue({ id: 'marina', name: 'Marina', role: 'admin', unitIds: [null] })
})

describe('signIn', () => {
  it('signs in someone who belongs to an approved organization', async () => {
    expect(await signIn(credentials)).toBe('signed-in')
    expect(repository.signOut).not.toHaveBeenCalled()
  })

  it('trims the email but never the password', async () => {
    await signIn(credentials)
    expect(repository.signIn).toHaveBeenCalledWith({ email: 'marina@example.com', password: ' with spaces ' })
  })

  it('returns why it failed without looking for the user', async () => {
    repository.signIn.mockResolvedValue('wrong-credentials')
    expect(await signIn(credentials)).toBe('wrong-credentials')
    expect(repository.loadSignedInUser).not.toHaveBeenCalled()
  })

  it('does not keep the session of an account without access, such as a camera', async () => {
    repository.loadSignedInUser.mockResolvedValue(null)
    expect(await signIn(credentials)).toBe('no-access')
    expect(repository.signOut).toHaveBeenCalledOnce()
  })

  it('says the organization is waiting for approval, and does not keep the session', async () => {
    repository.loadSignedInUser.mockResolvedValue(null)
    repository.isAwaitingApproval.mockResolvedValue(true)
    expect(await signIn(credentials)).toBe('awaiting-approval')
    expect(repository.signOut).toHaveBeenCalledOnce()
  })

  it('says it is unavailable when the connection fails halfway', async () => {
    repository.loadSignedInUser.mockRejectedValue(new Error('offline'))
    expect(await signIn(credentials)).toBe('unavailable')
  })
})

describe('requestOrganization', () => {
  it('trims what the person typed, but never the password', async () => {
    repository.requestOrganization.mockResolvedValue('requested')
    const signUp = {
      organizationName: ' Viação Horizonte ',
      timeZone: 'America/Manaus',
      adminName: ' Marina Costa ',
      email: ' marina@example.com ',
      password: ' with spaces ',
    }
    expect(await requestOrganization(signUp)).toBe('requested')
    expect(repository.requestOrganization).toHaveBeenCalledWith({
      organizationName: 'Viação Horizonte',
      timeZone: 'America/Manaus',
      adminName: 'Marina Costa',
      email: 'marina@example.com',
      password: ' with spaces ',
    })
  })
})

describe('createDemoAccount', () => {
  it('trims what the person typed, but never the password', async () => {
    repository.createDemoAccount.mockResolvedValue('requested')
    expect(await createDemoAccount({ name: ' Ana Souza ', email: ' ana@example.com ', password: ' with spaces ' })).toBe('requested')
    expect(repository.createDemoAccount).toHaveBeenCalledWith({
      name: 'Ana Souza',
      email: 'ana@example.com',
      password: ' with spaces ',
    })
  })
})
