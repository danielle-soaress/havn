import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createDemoAccount,
  createPassword,
  readConfirmationLink,
  requestOrganization,
  resendConfirmation,
} from '@/domain/accounts/accounts-repository'
import { supabase } from '@/shared/lib/supabase'

vi.mock('@/shared/lib/supabase')

const website = 'https://havn.example'
const signInPage = `${website}/sign-in.html`
const auth = { signUp: vi.fn(), resend: vi.fn(), updateUser: vi.fn() }

beforeEach(() => {
  vi.resetAllMocks()
  vi.stubGlobal('window', { location: { origin: website } })
  vi.mocked(supabase).mockReturnValue({ auth } as unknown as ReturnType<typeof supabase>)
  auth.signUp.mockResolvedValue({ error: null })
  auth.resend.mockResolvedValue({ error: null })
})

afterAll(() => {
  vi.unstubAllGlobals()
})

describe('sign-up', () => {
  const credentials = { email: 'ana@example.com', password: 'a long password' }

  it('sends what the database needs to create the demo account', async () => {
    expect(await createDemoAccount({ ...credentials, name: 'Ana Souza' })).toBe('requested')
    expect(auth.signUp).toHaveBeenCalledWith({
      ...credentials,
      options: { emailRedirectTo: `${signInPage}?confirmation`, data: { demo_account: true, full_name: 'Ana Souza' } },
    })
  })

  it('sends what the database needs to create the organization', async () => {
    const organization = { organizationName: 'Viação Horizonte', timeZone: 'America/Manaus', adminName: 'Ana Souza' }
    expect(await requestOrganization({ ...credentials, ...organization })).toBe('requested')
    expect(auth.signUp).toHaveBeenCalledWith({
      ...credentials,
      options: {
        emailRedirectTo: `${signInPage}?confirmation`,
        data: { organization_name: 'Viação Horizonte', time_zone: 'America/Manaus', full_name: 'Ana Souza' },
      },
    })
  })

  it('never says in the link which account was requested, because the first request is the one that counts', async () => {
    await createDemoAccount({ ...credentials, name: 'Ana Souza' })
    await resendConfirmation(credentials.email)
    const links = [auth.signUp.mock.lastCall![0], auth.resend.mock.lastCall![0]].map(({ options }) => options.emailRedirectTo)
    expect(links).toEqual([`${signInPage}?confirmation`, `${signInPage}?confirmation`])
  })
})

describe('createPassword', () => {
  it.each([
    [null, 'created'],
    [{ code: 'same_password' }, 'same-password'],
    [{ code: 'weak_password' }, 'weak-password'],
    [{}, 'unavailable'],
  ])('answers %j with %s', async (error, result) => {
    auth.updateUser.mockResolvedValue({ error })
    expect(await createPassword('a long password')).toBe(result)
    expect(auth.updateUser).toHaveBeenCalledExactlyOnceWith({ password: 'a long password' })
  })
})

describe('readConfirmationLink', () => {
  it('knows who opened the page from the link in the email', () => {
    expect(readConfirmationLink(new URL(`${signInPage}?confirmation&code=abc`))).toBe('confirmed')
  })

  it('knows when the link expired or was already used', () => {
    const address = new URL(`${signInPage}?confirmation&error=access_denied&error_code=otp_expired`)
    expect(readConfirmationLink(address)).toBe('link-expired')
  })

  it('says nothing to who only opened the page', () => {
    expect(readConfirmationLink(new URL(signInPage))).toBeNull()
  })
})
