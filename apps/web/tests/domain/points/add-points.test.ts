import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as pointsRepository from '@/domain/points/points-repository'
import {
  addPoints,
  cameraNameFor,
  createCredentials,
  hasConnectedWith,
  hideCredential,
  isConnected,
  isNameTaken,
} from '@/domain/points/points-service'
import type { NewLocation, Point } from '@/domain/points/points'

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

  it.each([
    ['fixed_site', 'Rua A, 10'],
    ['vehicle', ''],
    ['remote', ''],
  ] as const)('sends the typed address of a %s as "%s"', async (type, address) => {
    vi.mocked(pointsRepository.addLocation).mockResolvedValue([front])
    await addPoints({ ...bus, type, address: 'Rua A, 10' }, ['Front'])
    expect(pointsRepository.addLocation).toHaveBeenCalledWith({ ...bus, type, address }, ['Front'])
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

describe('hasConnectedWith', () => {
  const credential = { pointId: 'front', code: `hv_pt_A1B2C3D4E5F6${'0'.repeat(32)}` }

  it('recognizes the device that used the credential', () => {
    expect(hasConnectedWith(credential, { connection: 'online', usedCredentialIds: ['a1b2c3d4e5f6'] })).toBe(true)
    expect(hasConnectedWith(credential, { connection: 'paused', usedCredentialIds: ['000000000000', 'a1b2c3d4e5f6'] })).toBe(true)
  })

  it.each([
    ['the previous device is still there', { connection: 'online', usedCredentialIds: ['000000000000'] }],
    ['the device does not say which credential it used', { connection: 'online' }],
    ['the device left', { connection: 'offline', usedCredentialIds: ['a1b2c3d4e5f6'] }],
    ['the monitoring center lost its connection', { connection: 'unknown', usedCredentialIds: ['a1b2c3d4e5f6'] }],
  ] satisfies [string, Partial<Point>][])('keeps waiting when %s', (_, point) => {
    expect(hasConnectedWith(credential, point)).toBe(false)
  })
})

describe('hideCredential', () => {
  it('shows only the prefix and the last four characters', () => {
    expect(hideCredential(`hv_pt_${'A'.repeat(40)}C81W`)).toBe('hv_pt_••••••••C81W')
  })
})

describe('cameraNameFor', () => {
  const suggestions = [{ label: 'Sala', name: 'Câmera da sala' }]

  it.each(['Sala', ' sala ', 'Câmera da sala', 'camera da SALA'])('takes "%s" as the suggested camera', (typedName) => {
    expect(cameraNameFor(typedName, suggestions)).toBe('Câmera da sala')
  })

  it('keeps any other name as it was typed', () => {
    expect(cameraNameFor(' Sala 2 ', suggestions)).toBe('Sala 2')
  })
})

describe('isNameTaken', () => {
  it('ignores case and spaces around the name', () => {
    expect(isNameTaken(' FRONT ', [front])).toBe(true)
    expect(isNameTaken('Rear', [front])).toBe(false)
  })
})
