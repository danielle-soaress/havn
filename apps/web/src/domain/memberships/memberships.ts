export type Role = 'admin' | 'operator'

export interface Membership {
  userId: string
  name: string
  email: string
  role: Role
  awaitingFirstAccess: boolean
}

export interface NewOperator {
  name: string
  email: string
}

export type AddOperatorFailure = 'email-taken' | 'invalid-email' | 'demo-limit' | 'unavailable'

export interface OperatorAccess {
  operator: Membership
  temporaryPassword: string
}

export type AddOperatorResult = OperatorAccess | AddOperatorFailure
