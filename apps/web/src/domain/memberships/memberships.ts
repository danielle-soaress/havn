export type Role = 'admin' | 'operator'

export interface Membership {
  id: string
  name: string
  email: string
  role: Role
}

export type NewMembership = Omit<Membership, 'id'>
