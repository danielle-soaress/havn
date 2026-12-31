import { beforeEach, describe, expect, it, vi } from 'vitest'
import { rules } from '@/domain/rules'
import * as settingsRepository from '@/domain/settings/settings-repository'
import { findLimitErrors, saveAlertSettings, saveOrganization } from '@/domain/settings/settings-service'
import type { AlertLimit, AlertLimits } from '@/domain/settings/settings'

vi.mock('@/domain/settings/settings-repository')

const repository = vi.mocked(settingsRepository)

beforeEach(() => vi.resetAllMocks())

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
  const displayLabels = { firstUnit: 'Garage', secondUnit: 'Line', vehicle: ' Train ', fixedSite: 'Station', remote: 'Remote' }

  it('sends the names without spaces around them, and returns what was saved', async () => {
    const saved = await saveOrganization({ name: '  Metro Line  ', timeZone: 'America/Manaus', displayLabels })
    expect(saved).toEqual({
      name: 'Metro Line',
      timeZone: 'America/Manaus',
      displayLabels: { ...displayLabels, vehicle: 'Train' },
    })
    expect(repository.saveOrganization).toHaveBeenCalledExactlyOnceWith(saved)
  })

  it('returns the alert settings that were saved', async () => {
    const alerts = { confirmationPreset: 'repetitions', limits: { ...limits, retentionDays: 60 } } as const
    expect(await saveAlertSettings(alerts)).toEqual(alerts)
    expect(repository.saveAlertSettings).toHaveBeenCalledExactlyOnceWith(alerts)
  })

  it('does not say that it saved when the database refuses', async () => {
    repository.saveAlertSettings.mockRejectedValue(new Error('offline'))
    await expect(saveAlertSettings({ confirmationPreset: 'standard', limits })).rejects.toThrow('offline')
  })
})
