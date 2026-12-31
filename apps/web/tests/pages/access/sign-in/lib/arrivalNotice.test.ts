import { describe, expect, it } from 'vitest'
import { readArrivalNotice } from '@/pages/access/sign-in/lib/arrivalNotice'
import { links } from '@/shared/lib/links'

const arriveAt = (address: string) => readArrivalNotice(new URL(address, 'https://havn.example'))

describe('readArrivalNotice', () => {
  it('says to sign in when the person tried to open the center', () => {
    expect(arriveAt(links.signInRequired)).toBe('sign-in-required')
  })

  it('still tells how the email confirmation went', () => {
    expect(arriveAt(`${links.signIn}?confirmation`)).toBe('confirmed')
    expect(arriveAt(`${links.signIn}?confirmation&error=access_denied`)).toBe('link-expired')
  })

  it('says nothing to someone who opened the page on their own', () => {
    expect(arriveAt(links.signIn)).toBeNull()
  })
})
