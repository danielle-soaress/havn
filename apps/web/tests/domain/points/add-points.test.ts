import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as pointsRepository from '@/domain/points/points-repository'
import { addPoints, createCredentials, hideCredential, isConnected, isNameTaken } from '@/domain/points/points-service'
import type { NewLocation } from '@/domain/points/points'

vi.mock('@/domain/points/points-repository')

const bus: NewLocation = { name: 'Bus', type: 'vehicle', unitId: null, address: '' }
const front = { id: 'front', name: 'Front' }

beforeEach(() => vi.resetAllMocks())

describe('addPoints', () => {
  it('creates the location together with its cameras', async () => {
    vi.mocked(pointsRepository.addLocation).mockResolvedValue([front])
    expect(await addPoints(bus, ['Front'])).toEqual([front])
    expect(pointsRepository.addLocation).toHaveBeenCalledWith(bus, ['Front'])
  })

  it('adds cameras to a location that exists', async () => {
    vi.mocked(pointsRepository.addPoints).mockResolvedValue([front])
    expect(await addPoints({ id: 'bus' }, ['Front'])).toEqual([front])
    expect(pointsRepository.addLocation).not.toHaveBeenCalled()
  })

  it.each([
    ['23505', 'name-taken'],
    ['PT403', 'demo-limit'],
    ['PT404', 'refused'],
    ['42501', 'refused'],
    ['', 'unavailable'],
  ])('explains the refusal %s', async (code, failure) => {
    vi.mocked(pointsRepository.addLocation).mockRejectedValue({ code })
    expect(await addPoints(bus, ['Front'])).toBe(failure)
  })
})

describe('createCredentials', () => {
  it('returns one credential for each camera', async () => {
    const credentials = [{ pointId: 'front', code: 'hv_pt_1' }]
    vi.mocked(pointsRepository.createCredentials).mockResolvedValue(credentials)
    expect(await createCredentials('274913', ['front'])).toEqual(credentials)
  })

  it.each(['wrong', 'locked', 'missing'] as const)('tells when the PIN is %s', async (answer) => {
    vi.mocked(pointsRepository.createCredentials).mockResolvedValue(answer)
    expect(await createCredentials('274913', ['front'])).toBe(`${answer}-pin`)
  })

  it.each([
    ['PT409', 'open-alert'],
    ['PT404', 'refused'],
    ['', 'unavailable'],
  ])('explains the refusal %s', async (code, failure) => {
    vi.mocked(pointsRepository.createCredentials).mockRejectedValue({ code })
    expect(await createCredentials('274913', ['front'])).toBe(failure)
  })
})

describe('isConnected', () => {
  it.each([
    ['online', true],
    ['paused', true],
    ['offline', false],
    ['unknown', false],
    [undefined, false],
  ] as const)('a camera that is %s: %s', (connection, connected) => {
    expect(isConnected(connection)).toBe(connected)
  })
})

describe('hideCredential', () => {
  it('shows only the prefix and the last four characters', () => {
    expect(hideCredential(`hv_pt_${'A'.repeat(40)}C81W`)).toBe('hv_pt_••••••••C81W')
  })
})

describe('isNameTaken', () => {
  it('ignores case and spaces around the name', () => {
    expect(isNameTaken(' FRONT ', [front])).toBe(true)
    expect(isNameTaken('Rear', [front])).toBe(false)
  })
})
