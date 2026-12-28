import * as settingsRepository from './settings-repository.ts'
import type {
  AlertLimit,
  AlertLimitError,
  AlertLimits,
  AlertSettings,
  DisplayLabel,
  OrganizationSettings,
  SettingsData,
} from './settings.ts'

export const ALERT_LIMIT_RANGES: Record<AlertLimit, { min: number; max: number }> = {
  alertRepeatMinutes: { min: 1, max: 10 },
  alertEscalateMinutes: { min: 2, max: 15 },
  alertResolveMinutes: { min: 2, max: 30 },
  operatorOfflineMinutes: { min: 1, max: 10 },
  lateAlertMinutes: { min: 1, max: 30 },
  retryWindowHours: { min: 5, max: 48 },
  extraSnapshotsMax: { min: 0, max: 10 },
  retentionDays: { min: 7, max: 90 },
}

export function findLimitErrors(limits: AlertLimits): Partial<Record<AlertLimit, AlertLimitError>> {
  const errors: Partial<Record<AlertLimit, AlertLimitError>> = {}
  for (const limit of Object.keys(ALERT_LIMIT_RANGES) as AlertLimit[]) {
    const { min, max } = ALERT_LIMIT_RANGES[limit]
    const value = limits[limit]
    if (!Number.isInteger(value) || value < min || value > max) errors[limit] = 'outOfRange'
  }
  if (!errors.alertEscalateMinutes && limits.alertEscalateMinutes <= limits.alertRepeatMinutes) {
    errors.alertEscalateMinutes = 'beforeUnitNotice'
  }
  return errors
}

export function loadSettings(): Promise<SettingsData> {
  return settingsRepository.loadSettings()
}

export function saveOrganization({ name, timeZone, displayLabels }: OrganizationSettings): Promise<OrganizationSettings> {
  const trimmedLabels = Object.fromEntries(
    Object.entries(displayLabels).map(([label, text]) => [label, text.trim()]),
  ) as Record<DisplayLabel, string>
  return settingsRepository.saveOrganization({ name: name.trim(), timeZone, displayLabels: trimmedLabels })
}

export function saveAlertSettings(alerts: AlertSettings): Promise<AlertSettings> {
  return settingsRepository.saveAlertSettings(alerts)
}
