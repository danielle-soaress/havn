import { mockSettings } from './settings-mock.ts'
import type { AlertSettings, OrganizationSettings, SettingsData } from './settings.ts'

export async function loadSettings(): Promise<SettingsData> {
  return { ...mockSettings }
}

export async function saveOrganization(organization: OrganizationSettings): Promise<OrganizationSettings> {
  mockSettings.organization = organization
  return organization
}

export async function saveAlertSettings(alerts: AlertSettings): Promise<AlertSettings> {
  mockSettings.alerts = alerts
  return alerts
}
