import type { Preset } from '@havn/sfh-detector'
import { supabase } from '@/shared/lib/supabase.ts'
import type { AlertSettings, DisplayLabels, OrganizationSettings, SettingsData } from './settings.ts'

const TIMEOUT_MS = 5_000

const timeout = () => AbortSignal.timeout(TIMEOUT_MS)

export async function loadSettings(): Promise<SettingsData> {
  const { data } = await supabase()
    .from('organization_settings')
    .select('*, organizations!inner(name, is_demo)')
    .eq('organizations.status', 'approved')
    .abortSignal(timeout())
    .single()
    .throwOnError()

  return {
    organization: {
      name: data.organizations.name,
      timeZone: data.timezone,
      displayLabels: data.display_labels as Partial<DisplayLabels>,
    },
    alerts: {
      confirmationPreset: data.confirmation_preset as Preset,
      limits: {
        alertRepeatMinutes: data.alert_repeat_minutes,
        alertEscalateMinutes: data.alert_escalate_minutes,
        alertResolveMinutes: data.alert_resolve_minutes,
        operatorOfflineMinutes: data.operator_offline_minutes,
        lateAlertMinutes: data.late_alert_minutes,
        retryWindowHours: data.retry_window_hours,
        extraSnapshotsMax: data.extra_snapshots_max,
        retentionDays: data.retention_days,
      },
    },
    isDemo: data.organizations.is_demo,
  }
}

export async function saveOrganization({ name, timeZone, displayLabels }: OrganizationSettings): Promise<void> {
  await supabase()
    .rpc('save_organization', { organization_name: name, time_zone: timeZone, display_labels: displayLabels })
    .abortSignal(timeout())
    .throwOnError()
}

export async function saveAlertSettings({ confirmationPreset, limits }: AlertSettings): Promise<void> {
  await supabase()
    .rpc('save_alert_settings', {
      confirmation_preset: confirmationPreset,
      alert_repeat_minutes: limits.alertRepeatMinutes,
      alert_escalate_minutes: limits.alertEscalateMinutes,
      alert_resolve_minutes: limits.alertResolveMinutes,
      operator_offline_minutes: limits.operatorOfflineMinutes,
      late_alert_minutes: limits.lateAlertMinutes,
      retry_window_hours: limits.retryWindowHours,
      extra_snapshots_max: limits.extraSnapshotsMax,
      retention_days: limits.retentionDays,
    })
    .abortSignal(timeout())
    .throwOnError()
}
