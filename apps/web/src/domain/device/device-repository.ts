import type { Preset } from '@havn/sfh-detector'
import { isAuthRetryableFetchError, type SupabaseClient } from '@supabase/supabase-js'
import { adjustClock, deviceTime } from '@/shared/lib/clock.ts'
import type { Database } from '@/shared/lib/database.types.ts'
import { openPresence } from '@/shared/lib/presence.ts'
import { createSupabase } from '@/shared/lib/supabase.ts'
import type { CredentialPoint, PointReport, WatchState } from './device.ts'

export type PointSession = SupabaseClient<Database>

export interface LeftSession {
  session: PointSession
  accountId: string | undefined
}

const TIMEOUT_MS = 20_000

let credentialSession: PointSession | undefined
let pointSession: PointSession | undefined

const fetchWithTimeout: typeof fetch = (input, init) =>
  fetch(input, { ...init, signal: init?.signal ?? AbortSignal.timeout(TIMEOUT_MS) })

function openSession(auth: { storageKey?: string; persistSession?: boolean; autoRefreshToken?: boolean }) {
  return createSupabase({
    auth: { detectSessionInUrl: false, ...auth },
    realtime: { worker: true },
    global: { fetch: fetchWithTimeout },
  })
}

export function openPointSession(pointId: string): PointSession {
  pointSession = openSession({ storageKey: `havn-point-${pointId}` })
  return pointSession
}

export function pointSupabase(): PointSession {
  if (!pointSession) throw new Error('This device is not connected to a point')
  return pointSession
}

export async function signInWithCredential(accountCode: string, secret: string): Promise<CredentialPoint> {
  credentialSession = openSession({
    storageKey: 'havn-credential',
    persistSession: false,
    autoRefreshToken: false,
  })
  const { error } = await credentialSession.auth.signInWithPassword({
    email: `${accountCode.toLowerCase()}@points.havn.invalid`,
    password: secret,
  })
  if (error) throw error
  const { data } = await credentialSession.rpc('check_credential').single().throwOnError()
  return { id: data.point_id, name: data.point_name, locationName: data.location_name }
}

export async function connectDevice(pointId: string): Promise<void> {
  const session = (await credentialSession?.auth.getSession())?.data.session
  if (!session) throw new Error('The credential was not checked')
  const point = openPointSession(pointId)
  const { error } = await point.auth.setSession(session)
  if (error) throw error
  await point.rpc('connect_device', { node_type: 'web' }).throwOnError()
}

export async function leavePoint(): Promise<LeftSession> {
  const session = pointSupabase()
  const { data } = await session.auth.getSession()
  pointSession = undefined
  return { session, accountId: data.session?.user.id }
}

export async function closeSession({ session, accountId }: LeftSession): Promise<void> {
  await session.removeAllChannels()
  const { data } = await session.auth.getSession()
  if (data.session?.user.id === accountId) await session.auth.signOut({ scope: 'local' })
  else await session.auth.stopAutoRefresh()
}

export async function reportAlive(): Promise<PointReport> {
  const askedAt = deviceTime()
  const { data } = await pointSupabase().rpc('point_heartbeat').single().throwOnError()
  adjustClock(new Date(data.server_time), askedAt)
  return {
    orgId: data.org_id,
    name: data.point_name,
    inVehicle: data.in_vehicle,
    preset: data.confirmation_preset as Preset,
  }
}

export async function lostItsPoint(error: unknown): Promise<boolean> {
  const { data, error: sessionError } = await pointSupabase().auth.getSession()
  if (isAuthRetryableFetchError(sessionError)) return false
  return data.session === null || (error as { code?: string } | null)?.code === '42501'
}

export interface Presence {
  update: (state: WatchState) => void
  leave: () => void
}

export function joinPresence(pointId: string, initial: WatchState): Presence {
  let state = initial
  let announce: (() => void) | undefined

  const session = pointSupabase()
  const leave = openPresence(session, `point:${pointId}`, pointId, (channel) => {
    const sayWhoIsHere = async () => {
      const { data } = await session.auth.getSession()
      await channel.track({ state, credentialId: data.session?.user.email?.split('@')[0] })
    }
    channel.subscribe((status) => {
      announce = status === 'SUBSCRIBED' ? () => void sayWhoIsHere() : undefined
      announce?.()
    })
  })
  return {
    update: (next) => {
      state = next
      announce?.()
    },
    leave,
  }
}
