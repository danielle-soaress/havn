import { rules } from '../rules.ts'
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

export function findLimitErrors(limits: AlertLimits): Partial<Record<AlertLimit, AlertLimitError>> {
  const errors: Partial<Record<AlertLimit, AlertLimitError>> = {}
  for (const limit of Object.keys(rules.alertLimits) as AlertLimit[]) {
    const { min, max } = rules.alertLimits[limit]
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
