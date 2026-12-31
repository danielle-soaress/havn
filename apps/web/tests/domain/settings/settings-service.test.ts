import { describe, expect, it } from 'vitest'
import { rules } from '@/domain/rules'
import {
  findLimitErrors,
  loadSettings,
  saveAlertSettings,
  saveOrganization,
} from '@/domain/settings/settings-service'
import type { AlertLimit, AlertLimits } from '@/domain/settings/settings'

const limits: AlertLimits = {
  alertRepeatMinutes: 3,
  alertEscalateMinutes: 5,
  alertResolveMinutes: 10,
  operatorOfflineMinutes: 2,
  lateAlertMinutes: 5,
  retryWindowHours: 24,
  extraSnapshotsMax: 3,
  retentionDays: 30,
}

describe('findLimitErrors', () => {
  it('accepts the defaults', () => {
    expect(findLimitErrors(limits)).toEqual({})
  })

  it.each(Object.entries(rules.alertLimits) as [AlertLimit, { min: number; max: number }][])(
    'keeps %s inside its range',
    (limit, { min, max }) => {
      expect(findLimitErrors({ ...limits, [limit]: min - 1 })[limit]).toBe('outOfRange')
      expect(findLimitErrors({ ...limits, [limit]: max + 1 })[limit]).toBe('outOfRange')
      expect(findLimitErrors({ ...limits, [limit]: min })[limit]).not.toBe('outOfRange')
      expect(findLimitErrors({ ...limits, [limit]: max })[limit]).not.toBe('outOfRange')
    },
  )

  it('refuses an empty or broken number', () => {
    expect(findLimitErrors({ ...limits, extraSnapshotsMax: Number.NaN })).toEqual({ extraSnapshotsMax: 'outOfRange' })
    expect(findLimitErrors({ ...limits, retentionDays: 7.5 })).toEqual({ retentionDays: 'outOfRange' })
  })

  it('notifies the other units only after the unit itself', () => {
    const error = { alertEscalateMinutes: 'beforeUnitNotice' }
    expect(findLimitErrors({ ...limits, alertRepeatMinutes: 6, alertEscalateMinutes: 4 })).toEqual(error)
    expect(findLimitErrors({ ...limits, alertRepeatMinutes: 5, alertEscalateMinutes: 5 })).toEqual(error)
    expect(findLimitErrors({ ...limits, alertRepeatMinutes: 5, alertEscalateMinutes: 6 })).toEqual({})
  })
})

describe('saving', () => {
  it('keeps what was saved, without spaces around the names', async () => {
    const { organization } = await loadSettings()
    await saveOrganization({
      ...organization,
      name: '  Metro Line  ',
      displayLabels: { ...organization.displayLabels, vehicle: ' Train ' },
    })
    const saved = (await loadSettings()).organization
    expect(saved.name).toBe('Metro Line')
    expect(saved.displayLabels.vehicle).toBe('Train')
  })

  it('keeps the alert settings', async () => {
    await saveAlertSettings({ confirmationPreset: 'repetitions', limits: { ...limits, retentionDays: 60 } })
    const { alerts } = await loadSettings()
    expect(alerts.confirmationPreset).toBe('repetitions')
    expect(alerts.limits.retentionDays).toBe(60)
  })
})
