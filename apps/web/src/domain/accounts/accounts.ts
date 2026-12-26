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
