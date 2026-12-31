import { rules } from '../rules.ts'
import * as settingsRepository from './settings-repository.ts'
import type {
  AlertLimit,
  AlertLimitError,
  AlertLimits,
  AlertSettings,
  DisplayLabels,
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

export async function saveOrganization({
  name,
  timeZone,
  displayLabels,
}: OrganizationSettings): Promise<OrganizationSettings> {
  const trimmedLabels = Object.fromEntries(
    Object.entries(displayLabels).map(([label, text]) => [label, text.trim()]),
  ) as DisplayLabels
  const organization = { name: name.trim(), timeZone, displayLabels: trimmedLabels }
  await settingsRepository.saveOrganization(organization)
  return organization
}

export async function saveAlertSettings(alerts: AlertSettings): Promise<AlertSettings> {
  await settingsRepository.saveAlertSettings(alerts)
  return alerts
}
