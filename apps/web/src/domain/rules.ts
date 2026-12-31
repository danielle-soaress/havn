import { gestureRules } from '@havn/sfh-detector'
import type { AlertLimit } from './settings/settings.ts'

const { standard, repetitions } = gestureRules.presets

const alertLimits: Record<AlertLimit, { min: number; max: number }> = {
  alertRepeatMinutes: { min: 1, max: 10 },
  alertEscalateMinutes: { min: 2, max: 15 },
  alertResolveMinutes: { min: 2, max: 30 },
  operatorOfflineMinutes: { min: 1, max: 10 },
  lateAlertMinutes: { min: 1, max: 30 },
  retryWindowHours: { min: 5, max: 48 },
  extraSnapshotsMax: { min: 0, max: 10 },
  retentionDays: { min: 7, max: 90 },
}

export const rules = {
  gesture: {
    fistHoldSeconds: standard.fist_hold_ms / 1000,
    repetitions: repetitions.times,
    maxGapSeconds: repetitions.max_gap_ms / 1000,
  },
  signUp: { maxNameLength: 120, minPasswordLength: 12, linkValidHours: 1 },
  pin: { length: 6, maxErrors: 5, lockMinutes: 15 },
  credential: { validHours: 24 },
  signals: { keepTryingHours: 24 },
  snapshots: { beforeSignal: 2, afterSignal: 2, answerSeconds: 15, requestValidSeconds: 60 },
  alertLimits,
}
