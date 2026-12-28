import type { Preset } from '@havn/sfh-detector'

export type DisplayLabel = 'firstUnit' | 'secondUnit' | 'vehicle' | 'fixedSite' | 'remote'

export interface OrganizationSettings {
  name: string
  timeZone: string
  displayLabels: Record<DisplayLabel, string>
}

export type AlertLimit =
  | 'alertRepeatMinutes'
  | 'alertEscalateMinutes'
  | 'alertResolveMinutes'
  | 'operatorOfflineMinutes'
  | 'lateAlertMinutes'
  | 'retryWindowHours'
  | 'extraSnapshotsMax'
  | 'retentionDays'

export type AlertLimits = Record<AlertLimit, number>

export type AlertLimitError = 'outOfRange' | 'beforeUnitNotice'

export interface AlertSettings {
  confirmationPreset: Preset
  limits: AlertLimits
}

export interface DemoLimits {
  points: number
  operators: number
  days: number
}

export interface SettingsData {
  organization: OrganizationSettings
  alerts: AlertSettings
  isDemo: boolean
  demoLimits: DemoLimits
}
