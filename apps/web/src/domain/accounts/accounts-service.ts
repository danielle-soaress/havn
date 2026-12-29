import { SUPABASE_CONFIGURED } from '@/shared/lib/supabase.ts'
import * as accountsRepository from './accounts-repository.ts'
import type { Credentials, DemoSignUp, OrganizationSignUp, SignedInUser, SignInResult } from './accounts.ts'

export const SIGN_IN_OPEN: boolean = SUPABASE_CONFIGURED

export const SIGN_UP_OPEN: boolean = import.meta.env.VITE_APP_ENV !== 'prod'

export const MIN_PASSWORD_LENGTH = 12

export async function signIn({ email, password }: Credentials): Promise<SignInResult> {
  try {
    const result = await accountsRepository.signIn({ email: email.trim(), password })
    if (result !== 'signed-in' || (await accountsRepository.loadSignedInUser())) return result
    await accountsRepository.signOut()
    return 'no-access'
  } catch {
    return 'unavailable'
  }
}

export async function loadSignedInUser(): Promise<SignedInUser | null> {
  return SIGN_IN_OPEN ? accountsRepository.loadSignedInUser() : null
}

export function signOut(): Promise<void> {
  return accountsRepository.signOut()
}

export function onSignOut(callback: () => void): () => void {
  return SIGN_IN_OPEN ? accountsRepository.onSignOut(callback) : () => {}
}

export function requestOrganization(signUp: OrganizationSignUp): Promise<void> {
  return accountsRepository.requestOrganization(signUp)
}

export function createDemoAccount(signUp: DemoSignUp): Promise<void> {
  return accountsRepository.createDemoAccount(signUp)
}

export function resendConfirmation(email: string): Promise<void> {
  return accountsRepository.resendConfirmation(email)
}
