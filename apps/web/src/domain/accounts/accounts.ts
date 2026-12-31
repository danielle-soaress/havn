import type { Role } from '@/domain/memberships/memberships.ts'

export interface Credentials {
  email: string
  password: string
}

export interface OrganizationSignUp extends Credentials {
  organizationName: string
  timeZone: string
  adminName: string
}

export interface DemoSignUp extends Credentials {
  name: string
}

export interface SignedInUser {
  id: string
  name: string
  role: Role
  unitIds: (string | null)[]
}

export type SignInFailure =
  | 'wrong-credentials'
  | 'email-not-confirmed'
  | 'too-many-attempts'
  | 'awaiting-approval'
  | 'no-access'
  | 'unavailable'

export type SignInResult = 'signed-in' | SignInFailure

export type SignUpFailure = 'invalid-email' | 'too-many-attempts' | 'unavailable'

export type SignUpResult = 'requested' | SignUpFailure

export type CreatePasswordResult = 'created' | 'same-password' | 'weak-password' | 'unavailable'

export type EmailConfirmation = 'confirmed' | 'link-expired'
