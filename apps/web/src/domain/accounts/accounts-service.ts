import { SUPABASE_CONFIGURED } from '@/shared/lib/supabase.ts'
import * as accountsRepository from './accounts-repository.ts'
import type {
  CreatePasswordResult,
  Credentials,
  DemoSignUp,
  EmailConfirmation,
  OrganizationSignUp,
  SignedInUser,
  SignInResult,
  SignUpResult,
} from './accounts.ts'

export const SIGN_IN_OPEN: boolean = SUPABASE_CONFIGURED

export const SIGN_UP_OPEN: boolean = SUPABASE_CONFIGURED

export async function signIn({ email, password }: Credentials): Promise<SignInResult> {
  try {
    const result = await accountsRepository.signIn({ email: email.trim(), password })
    if (result !== 'signed-in' || (await accountsRepository.loadSignedInUser())) return result
    const awaitingApproval = await accountsRepository.isAwaitingApproval()
    await accountsRepository.signOut()
    return awaitingApproval ? 'awaiting-approval' : 'no-access'
  } catch {
    return 'unavailable'
  }
}

export async function loadSignedInUser(): Promise<SignedInUser | null> {
  return SIGN_IN_OPEN ? accountsRepository.loadSignedInUser() : null
}

export function mustCreatePassword(): Promise<boolean> {
  return accountsRepository.mustCreatePassword()
}

export async function createPassword(password: string): Promise<CreatePasswordResult> {
  try {
    return await accountsRepository.createPassword(password)
  } catch {
    return 'unavailable'
  }
}

export function signOut(): Promise<void> {
  return accountsRepository.signOut()
}

export function onSignOut(callback: () => void): () => void {
  return SIGN_IN_OPEN ? accountsRepository.onSignOut(callback) : () => {}
}

export function requestOrganization(signUp: OrganizationSignUp): Promise<SignUpResult> {
  return accountsRepository.requestOrganization({
    ...signUp,
    organizationName: signUp.organizationName.trim(),
    adminName: signUp.adminName.trim(),
    email: signUp.email.trim(),
  })
}

export function createDemoAccount(signUp: DemoSignUp): Promise<SignUpResult> {
  return accountsRepository.createDemoAccount({
    ...signUp,
    name: signUp.name.trim(),
    email: signUp.email.trim(),
  })
}

export function resendConfirmation(email: string): Promise<boolean> {
  return accountsRepository.resendConfirmation(email.trim())
}

export function readConfirmationLink(address: URL): EmailConfirmation | null {
  return accountsRepository.readConfirmationLink(address)
}
