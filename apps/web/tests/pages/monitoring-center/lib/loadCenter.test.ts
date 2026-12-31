import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as accountsService from '@/domain/accounts/accounts-service'
import type { SignedInUser } from '@/domain/accounts/accounts'
import * as alertsRepository from '@/domain/alerts/alerts-repository'
import type { Alert } from '@/domain/alerts/alerts'
import * as pinRepository from '@/domain/pin/pin-repository'
import * as pointsRepository from '@/domain/points/points-repository'
import * as settingsRepository from '@/domain/settings/settings-repository'
import type { SettingsData } from '@/domain/settings/settings'
import { loadCenter } from '@/pages/monitoring-center/lib/loadCenter'
import { links } from '@/shared/lib/links'

vi.mock('@/domain/accounts/accounts-service')
vi.mock('@/domain/alerts/alerts-repository')
vi.mock('@/domain/pin/pin-repository')
vi.mock('@/domain/points/points-repository')
vi.mock('@/domain/settings/settings-repository')

const admin: SignedInUser = { id: 'marina', name: 'Marina', role: 'admin', unitIds: [null] }
const settings = { alerts: { limits: { lateAlertMinutes: 8 } } } as SettingsData
const alert = { id: 'signal', pointId: 'front', status: 'new' } as Alert

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(accountsService.loadSignedInUser).mockResolvedValue(admin)
  vi.mocked(accountsService.mustCreatePassword).mockResolvedValue(false)
  vi.mocked(alertsRepository.loadAlerts).mockResolvedValue([alert])
  vi.mocked(alertsRepository.syncClock).mockResolvedValue()
  vi.mocked(settingsRepository.loadSettings).mockResolvedValue(settings)
  vi.mocked(pointsRepository.loadPoints).mockResolvedValue({
    units: [],
    locations: [{ id: 'bus', name: 'Bus', type: 'vehicle', unitId: null }],
    points: [{ id: 'front', name: 'Front', locationId: 'bus', connection: 'offline', lastSeenAt: null }],
  })
})

afterEach(() => vi.unstubAllGlobals())

describe('loadCenter', () => {
  it('sends someone who has not signed in to a sign-in page that says why', async () => {
    const replace = vi.fn()
    vi.stubGlobal('window', { location: { replace } })
    vi.mocked(accountsService.loadSignedInUser).mockResolvedValue(null)
    void loadCenter()
    await vi.waitFor(() => expect(replace).toHaveBeenCalledExactlyOnceWith(links.signInRequired))
    expect(alertsRepository.loadAlerts).not.toHaveBeenCalled()
  })

  it('brings the alerts to an admin who has no PIN yet', async () => {
    vi.mocked(pinRepository.hasPin).mockResolvedValue(false)
    const center = await loadCenter()
    expect(center?.mustCreatePin).toBe(true)
    expect(center?.alerts.map(({ id }) => id)).toEqual(['signal'])
  })

  it('asks for no PIN when the admin already has one', async () => {
    vi.mocked(pinRepository.hasPin).mockResolvedValue(true)
    expect((await loadCenter())?.mustCreatePin).toBe(false)
  })

  it('opens even when it cannot find out whether there is a PIN', async () => {
    vi.mocked(pinRepository.hasPin).mockRejectedValue(new Error('unavailable'))
    const center = await loadCenter()
    expect(center?.mustCreatePin).toBe(false)
    expect(center?.alerts).toHaveLength(1)
  })

  it('asks for a new password while the operator uses the temporary one', async () => {
    vi.mocked(accountsService.mustCreatePassword).mockResolvedValue(true)
    expect((await loadCenter())?.mustCreatePassword).toBe(true)
  })

  it('opens even when it cannot find out whether the password is temporary', async () => {
    vi.mocked(accountsService.mustCreatePassword).mockRejectedValue(new Error('unavailable'))
    const center = await loadCenter()
    expect(center?.mustCreatePassword).toBe(false)
    expect(center?.alerts).toHaveLength(1)
  })

  it('brings the limits that the organization chose', async () => {
    expect((await loadCenter())?.limits.lateAlertMinutes).toBe(8)
  })
})
