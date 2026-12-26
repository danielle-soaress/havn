import * as accountsRepository from './accounts-repository.ts'
import type { Credentials, DemoSignUp, OrganizationSignUp } from './accounts.ts'

export const ACCESS_OPEN: boolean = false

export const MIN_PASSWORD_LENGTH = 12

export function signIn(credentials: Credentials): Promise<void> {
  return accountsRepository.signIn(credentials)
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
