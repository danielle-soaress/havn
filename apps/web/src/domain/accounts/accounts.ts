export const ACCESS_OPEN: boolean = false

export const MIN_PASSWORD_LENGTH = 12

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

export const BRAZIL_TIME_ZONES = [
  { id: 'America/Noronha', label: 'América/Noronha (UTC−2)' },
  { id: 'America/Sao_Paulo', label: 'América/São Paulo (UTC−3)' },
  { id: 'America/Manaus', label: 'América/Manaus (UTC−4)' },
  { id: 'America/Rio_Branco', label: 'América/Rio Branco (UTC−5)' },
]

export const DEFAULT_TIME_ZONE = 'America/Sao_Paulo'
