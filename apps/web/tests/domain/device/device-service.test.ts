import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as deviceRepository from '@/domain/device/device-repository'
import {
  changeCamera,
  checkCredential,
  connectDevice,
  pointAccess,
  pointUsingCamera,
  stayConnected,
} from '@/domain/device/device-service'
import type { PointReport, SavedPoint } from '@/domain/device/device'
import { savedPoints, savePoint } from '@/domain/device/saved-points'
import { adjustClock } from '@/shared/lib/clock'

vi.mock('@/domain/device/device-repository')

const repository = vi.mocked(deviceRepository)
const code = 'A1B2C3D4E5F6'
const secret = '0123456789ABCDEF0123456789ABCDEF'
const checked = { id: 'front', name: 'Front', locationName: 'Bus' }
const session = {} as deviceRepository.PointSession
const report: PointReport = { orgId: 'org', name: 'Front', inVehicle: true, preset: 'standard' }
const front: SavedPoint = { id: 'front', name: 'Front', cameraId: 'webcam', inVehicle: true, preset: 'standard' }

function useMemoryStorage() {
  const kept = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => void kept.set(key, value),
  })
}

beforeEach(() => {
  vi.resetAllMocks()
  useMemoryStorage()
  vi.stubGlobal('navigator', { locks: { request: async (_name: string, _options: object, hold: (lock: object) => void) => void hold({}) } })
  repository.reportAlive.mockResolvedValue(report)
  repository.pointSupabase.mockReturnValue(session)
  repository.leavePoint.mockResolvedValue({ session, accountId: 'device' })
  repository.closeSession.mockResolvedValue()
})
afterEach(() => vi.unstubAllGlobals())

describe('checkCredential', () => {
  it('accepts the credential with spaces and in any case', async () => {
    repository.signInWithCredential.mockResolvedValue(checked)
    expect(await checkCredential(` hv_pt_${code.toLowerCase()}${secret.slice(0, 16)}\n${secret.slice(16)} `)).toEqual(checked)
    expect(repository.signInWithCredential).toHaveBeenCalledExactlyOnceWith(code, secret)
  })

  it('does not ask the server about something that is not a credential', async () => {
    expect(await checkCredential('hv_pt_123')).toBe('wrong-credential')
    expect(repository.signInWithCredential).not.toHaveBeenCalled()
  })

  it.each([
    ['invalid_credentials', 'wrong-credential'],
    ['PT410', 'expired-credential'],
    ['over_request_rate_limit', 'too-many-attempts'],
    [undefined, 'unavailable'],
  ])('explains the failure %s', async (errorCode, failure) => {
    repository.signInWithCredential.mockRejectedValue({ code: errorCode })
    expect(await checkCredential(`hv_pt_${code}${secret}`)).toBe(failure)
  })
})

describe('connectDevice', () => {
  it('remembers the point and its camera on this device', async () => {
    expect(await connectDevice(checked, 'webcam')).toEqual(front)
    expect(savedPoints()).toEqual([front])
  })

  it('remembers nothing when it could not connect', async () => {
    repository.connectDevice.mockRejectedValue(new TypeError('Failed to fetch'))
    expect(await connectDevice(checked, 'webcam')).toBe('unavailable')
    expect(savedPoints()).toEqual([])
  })

  it('does not connect with a credential that another device already used', async () => {
    repository.connectDevice.mockRejectedValue({ code: '42501' })
    expect(await connectDevice(checked, 'webcam')).toBe('wrong-credential')
    expect(savedPoints()).toEqual([])
  })
})

describe('cameras of this device', () => {
  it('tells which other point already uses a camera', () => {
    savePoint(front)
    expect(pointUsingCamera('webcam', 'rear')?.name).toBe('Front')
    expect(pointUsingCamera('webcam', 'front')).toBeUndefined()
  })

  it('changes the camera of a point without touching the others', () => {
    const rear = { ...front, id: 'rear', cameraId: 'usb' }
    savePoint(front)
    savePoint(rear)
    expect(changeCamera(front, 'other').cameraId).toBe('other')
    expect(savedPoints()).toEqual([{ ...front, cameraId: 'other' }, rear])
  })
})

describe('stayConnected', () => {
  const on = { connection: vi.fn(), change: vi.fn(), disconnect: vi.fn() }

  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('window', new EventTarget())
    savePoint(front)
  })
  afterEach(() => vi.useRealTimers())

  it('reports when it opens and every five minutes', async () => {
    const stop = stayConnected(front, on)
    await vi.advanceTimersByTimeAsync(0)
    expect(repository.reportAlive).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(5 * 60_000)
    expect(repository.reportAlive).toHaveBeenCalledTimes(2)
    expect(on.change).not.toHaveBeenCalled()
    stop()
    await vi.advanceTimersByTimeAsync(10 * 60_000)
    expect(repository.reportAlive).toHaveBeenCalledTimes(2)
  })

  it('follows a change made in the monitoring center', async () => {
    repository.reportAlive.mockResolvedValue({ ...report, name: 'Entrance' })
    const stop = stayConnected(front, on)
    await vi.advanceTimersByTimeAsync(0)
    expect(on.change).toHaveBeenCalledExactlyOnceWith({ ...front, name: 'Entrance' })
    expect(savedPoints()[0].name).toBe('Entrance')
    stop()
  })

  it('tries again soon, and at once when the internet returns', async () => {
    repository.reportAlive.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    repository.lostItsPoint.mockResolvedValue(false)
    const stop = stayConnected(front, on)
    await vi.advanceTimersByTimeAsync(0)
    expect(on.connection).toHaveBeenLastCalledWith(false)
    window.dispatchEvent(new Event('online'))
    await vi.advanceTimersByTimeAsync(0)
    expect(on.connection).toHaveBeenLastCalledWith(true)
    expect(on.disconnect).not.toHaveBeenCalled()
    stop()
  })

  it('forgets the point when the device was disconnected from it', async () => {
    repository.reportAlive.mockRejectedValue({ code: '42501' })
    repository.lostItsPoint.mockResolvedValue(true)
    stayConnected(front, on)
    await vi.advanceTimersByTimeAsync(0)
    expect(on.disconnect).toHaveBeenCalledOnce()
    expect(savedPoints()).toEqual([])
  })

  it('closes its session only after delivering what it kept', async () => {
    let finishDelivering = () => {}
    on.disconnect.mockImplementation(() => new Promise<void>((resolve) => (finishDelivering = resolve)))
    stayConnected(front, on)
    await vi.advanceTimersByTimeAsync(0)
    repository.reportAlive.mockRejectedValue({ code: '42501' })
    repository.lostItsPoint.mockResolvedValue(true)
    await vi.advanceTimersByTimeAsync(5 * 60_000)
    expect(on.disconnect).toHaveBeenCalledExactlyOnceWith({ orgId: 'org', session })
    expect(savedPoints()).toEqual([])
    expect(repository.closeSession).not.toHaveBeenCalled()
    finishDelivering()
    await vi.advanceTimersByTimeAsync(0)
    expect(repository.closeSession).toHaveBeenCalledExactlyOnceWith({ session, accountId: 'device' })
  })
})

describe('pointAccess', () => {
  afterEach(() => vi.useRealTimers())

  it('asks the server for the time again when the clock of the device changed', async () => {
    vi.useFakeTimers({ now: 0 })
    adjustClock(new Date(0), 0)
    await pointAccess()
    repository.reportAlive.mockClear()
    await pointAccess()
    expect(repository.reportAlive).not.toHaveBeenCalled()
    vi.setSystemTime(600_000)
    await pointAccess()
    expect(repository.reportAlive).toHaveBeenCalledOnce()
  })
})
