import * as accountsRepository from './accounts-repository.ts'
import type { Credentials, DemoSignUp, OrganizationSignUp } from './accounts.ts'

export const ACCESS_OPEN: boolean = false

export const MIN_PASSWORD_LENGTH = 12

export const BRAZIL_TIME_ZONES = [
  { id: 'America/Noronha', label: 'América/Noronha (UTC−2)' },
  { id: 'America/Sao_Paulo', label: 'América/São Paulo (UTC−3)' },
  { id: 'America/Manaus', label: 'América/Manaus (UTC−4)' },
  { id: 'America/Rio_Branco', label: 'América/Rio Branco (UTC−5)' },
]

export const DEFAULT_TIME_ZONE = 'America/Sao_Paulo'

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
