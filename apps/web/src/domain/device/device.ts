import type { Preset } from '@havn/sfh-detector'

export interface CredentialPoint {
  id: string
  name: string
  locationName: string
}

export interface SavedPoint {
  id: string
  name: string
  cameraId: string
  inVehicle: boolean
  preset: Preset
}

export type PointReport = Pick<SavedPoint, 'name' | 'inVehicle' | 'preset'> & { orgId: string }

export type WatchState = 'watching' | 'paused'

export type CredentialFailure = 'wrong-credential' | 'expired-credential' | 'too-many-attempts' | 'unavailable'
