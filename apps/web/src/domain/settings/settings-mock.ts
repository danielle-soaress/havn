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
      alertRepeatMinutes: 3,
      alertEscalateMinutes: 5,
      alertResolveMinutes: 10,
      operatorOfflineMinutes: 2,
      lateAlertMinutes: 5,
      retryWindowHours: 24,
      extraSnapshotsMax: 3,
      retentionDays: 30,
    },
  },
  isDemo: false,
  demoLimits: { points: 3, operators: 2, days: 7 },
}
