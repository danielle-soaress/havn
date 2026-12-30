import { describe, expect, it } from 'vitest'
import { readConfirmationLink } from '@/domain/accounts/accounts-repository'

const signInPage = 'https://havn.example/sign-in.html'

describe('readConfirmationLink', () => {
  it('knows who opened the page from the link in the email', () => {
    expect(readConfirmationLink(new URL(`${signInPage}?confirmation=organization&code=abc`))).toBe('organization-confirmed')
    expect(readConfirmationLink(new URL(`${signInPage}?confirmation=demo&code=abc`))).toBe('demo-confirmed')
  })

  it('does not guess the kind of account when the link does not say it', () => {
    expect(readConfirmationLink(new URL(`${signInPage}?confirmation=&code=abc`))).toBe('confirmed')
    expect(readConfirmationLink(new URL(`${signInPage}?confirmation=other&code=abc`))).toBe('confirmed')
  })

  it('knows when the link expired or was already used', () => {
    const address = new URL(`${signInPage}?confirmation=demo&error=access_denied&error_code=otp_expired`)
    expect(readConfirmationLink(address)).toBe('link-expired')
  })

  it('says nothing to who only opened the page', () => {
    expect(readConfirmationLink(new URL(signInPage))).toBeNull()
  })
})
