import { mockRequest } from './accounts-mock.ts'
import type { Credentials, DemoSignUp, OrganizationSignUp } from './accounts.ts'

export function signIn(_credentials: Credentials): Promise<void> {
  return mockRequest()
}

export function requestOrganization(_signUp: OrganizationSignUp): Promise<void> {
  return mockRequest()
}

export function createDemoAccount(_signUp: DemoSignUp): Promise<void> {
  return mockRequest()
}

export function resendConfirmation(_email: string): Promise<void> {
  return mockRequest()
}
