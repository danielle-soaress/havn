import type { Credentials, DemoSignUp, OrganizationSignUp } from './accounts.ts'

const MOCK_DELAY_MS = 400

function mockRequest(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, MOCK_DELAY_MS))
}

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
