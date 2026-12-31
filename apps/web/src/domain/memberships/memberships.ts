export type Role = 'admin' | 'operator'

export interface Membership {
  userId: string
  name: string
  email: string
  role: Role
}
