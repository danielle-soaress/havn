import type { Preset } from '@havn/sfh-detector'

export type DisplayLabel = 'firstUnit' | 'secondUnit' | 'vehicle' | 'fixedSite' | 'remote'

export type DisplayLabels = Record<DisplayLabel, string>

export interface OrganizationSettings {
  name: string
  timeZone: string
  displayLabels: DisplayLabels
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

export interface SettingsData {
  organization: Omit<OrganizationSettings, 'displayLabels'> & { displayLabels: Partial<DisplayLabels> }
  alerts: AlertSettings
  isDemo: boolean
}
