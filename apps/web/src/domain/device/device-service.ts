import { clockChanged } from '@/shared/lib/clock.ts'
import { SUPABASE_CONFIGURED } from '@/shared/lib/supabase.ts'
import * as deviceRepository from './device-repository.ts'
import type { PointSession } from './device-repository.ts'
import type { CredentialFailure, CredentialPoint, PointReport, SavedPoint, WatchState } from './device.ts'
import { forgetPoint, reserveForThisWindow, savedPoints, savePoint } from './saved-points.ts'

export const CONNECTING_OPEN: boolean = SUPABASE_CONFIGURED

const CREDENTIAL = /^HV_PT_([0-9A-F]{12})([0-9A-F]{32})$/
const REPORT_EVERY_MS = 5 * 60_000
const REPORT_AGAIN_MS = 15_000

const failures: Record<string, CredentialFailure> = {
  invalid_credentials: 'wrong-credential',
  over_request_rate_limit: 'too-many-attempts',
  PT410: 'expired-credential',
  '42501': 'wrong-credential',
}

const failureOf = (error: unknown): CredentialFailure =>
  failures[(error as { code?: string } | null)?.code ?? ''] ?? 'unavailable'

let opening: Promise<SavedPoint | null> | undefined
let report: PointReport | null = null

async function takeSavedPoint(): Promise<SavedPoint | null> {
  if (!CONNECTING_OPEN) return null
  for (const point of savedPoints()) {
    if (await reserveForThisWindow(point.id)) {
      deviceRepository.openPointSession(point.id)
      return point
    }
  }
  return null
}

export function openSavedPoint(): Promise<SavedPoint | null> {
  opening ??= takeSavedPoint()
  return opening
}

export function pointUsingCamera(cameraId: string, exceptPointId: string): SavedPoint | undefined {
  return savedPoints().find((point) => point.cameraId === cameraId && point.id !== exceptPointId)
}

export async function checkCredential(credential: string): Promise<CredentialPoint | CredentialFailure> {
  const parts = CREDENTIAL.exec(credential.replace(/\s/g, '').toUpperCase())
  if (!parts) return 'wrong-credential'
  try {
    return await deviceRepository.signInWithCredential(parts[1], parts[2])
  } catch (error) {
    return failureOf(error)
  }
}

export async function connectDevice(
  { id }: CredentialPoint,
  cameraId: string,
): Promise<SavedPoint | CredentialFailure> {
  try {
    await deviceRepository.connectDevice(id)
    report = await deviceRepository.reportAlive()
  } catch (error) {
    return failureOf(error)
  }
  const { name, inVehicle, preset } = report
  const point = { id, name, cameraId, inVehicle, preset }
  savePoint(point)
  await reserveForThisWindow(id)
  return point
}

export function changeCamera(point: SavedPoint, cameraId: string): SavedPoint {
  const changed = { ...point, cameraId }
  savePoint(changed)
  return changed
}

export interface PointAccess {
  orgId: string
  session: PointSession
}

export async function pointAccess(): Promise<PointAccess> {
  if (!report || clockChanged()) report = await deviceRepository.reportAlive()
  return { orgId: report.orgId, session: deviceRepository.pointSupabase() }
}

export function stayConnected(
  point: SavedPoint,
  on: {
    connection: (connected: boolean) => void
    change: (point: SavedPoint) => void
    disconnect: (access: PointAccess | null) => Promise<void>
  },
): () => void {
  let active = true
  let current = point
  let timer: ReturnType<typeof setTimeout> | undefined

  const tell = async () => {
    clearTimeout(timer)
    let connected = false
    try {
      report = await deviceRepository.reportAlive()
      connected = true
    } catch (error) {
      if (await deviceRepository.lostItsPoint(error).catch(() => false)) {
        if (!active) return
        active = false
        const left = await deviceRepository.leavePoint()
        const access = report && { orgId: report.orgId, session: left.session }
        report = null
        forgetPoint(point.id)
        await on.disconnect(access)
        await deviceRepository.closeSession(left).catch(() => {})
        return
      }
    }
    if (!active) return
    on.connection(connected)
    clearTimeout(timer)
    timer = setTimeout(() => void tell(), connected ? REPORT_EVERY_MS : REPORT_AGAIN_MS)
    if (!connected || !report) return
    const { name, inVehicle, preset } = report
    if (name === current.name && inVehicle === current.inVehicle && preset === current.preset) return
    current = { ...current, name, inVehicle, preset }
    savePoint(current)
    on.change(current)
  }

  const tellNow = () => void tell()
  tellNow()
  window.addEventListener('online', tellNow)
  return () => {
    active = false
    clearTimeout(timer)
    window.removeEventListener('online', tellNow)
  }
}

export function joinPresence(pointId: string, state: WatchState): deviceRepository.Presence {
  return deviceRepository.joinPresence(pointId, state)
}
