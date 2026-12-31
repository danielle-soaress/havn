import { rules } from '../rules.ts'
import type { SettingsData } from './settings.ts'

export const mockSettings: SettingsData = {
  organization: {
    name: 'Viação Horizonte',
    timeZone: 'America/Sao_Paulo',
    displayLabels: {
      firstUnit: 'Garagem',
      secondUnit: 'Linha',
      vehicle: 'Ônibus',
      fixedSite: 'Terminal',
      remote: 'Remoto',
    },
  },
  alerts: {
    confirmationPreset: 'standard',
    limits: {
      alertRepeatMinutes: rules.alertLimits.alertRepeatMinutes.initial,
      alertEscalateMinutes: rules.alertLimits.alertEscalateMinutes.initial,
      alertResolveMinutes: rules.alertLimits.alertResolveMinutes.initial,
      operatorOfflineMinutes: rules.alertLimits.operatorOfflineMinutes.initial,
      lateAlertMinutes: rules.alertLimits.lateAlertMinutes.initial,
      retryWindowHours: rules.alertLimits.retryWindowHours.initial,
      extraSnapshotsMax: rules.alertLimits.extraSnapshotsMax.initial,
      retentionDays: rules.alertLimits.retentionDays.initial,
    },
  },
  isDemo: false,
}
