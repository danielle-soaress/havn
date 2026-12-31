import { gestureRules } from '@havn/sfh-detector'
import type { AlertLimit } from './settings/settings.ts'

const { standard, repetitions } = gestureRules.presets

const alertLimits: Record<AlertLimit, { initial: number; min: number; max: number }> = {
  alertRepeatMinutes: { initial: 3, min: 1, max: 10 },
  alertEscalateMinutes: { initial: 5, min: 2, max: 15 },
  alertResolveMinutes: { initial: 10, min: 2, max: 30 },
  operatorOfflineMinutes: { initial: 2, min: 1, max: 10 },
  lateAlertMinutes: { initial: 5, min: 1, max: 30 },
  retryWindowHours: { initial: 24, min: 5, max: 48 },
  extraSnapshotsMax: { initial: 3, min: 0, max: 10 },
  retentionDays: { initial: 30, min: 7, max: 90 },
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
  snapshots: { beforeSignal: 2, afterSignal: 2, answerSeconds: 15, requestValidSeconds: 60 },
  alertLimits,
}
