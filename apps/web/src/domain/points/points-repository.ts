import { openPresence } from '@/shared/lib/presence.ts'
import { supabase } from '@/shared/lib/supabase.ts'
import type { Credential, LocationType, NewLocation, NewPoint, PinRefusal, PointConnection, PointsData } from './points.ts'

export async function loadPoints(): Promise<PointsData> {
  const [units, locations, points] = await Promise.all([
    supabase().from('units').select('id, name, parent_id').is('archived_at', null).order('name').throwOnError(),
    supabase()
      .from('locations')
      .select('id, name, location_type, unit_id, address')
      .is('archived_at', null)
      .order('name')
      .throwOnError(),
    supabase()
      .from('points')
      .select('id, name, location_id, last_seen_at')
      .eq('status', 'active')
      .order('name')
      .throwOnError(),
  ])

  return {
    units: units.data.map(({ id, name, parent_id }) => ({ id, name, parentId: parent_id })),
    locations: locations.data.map(({ id, name, location_type, unit_id, address }) => ({
      id,
      name,
      type: location_type as LocationType,
      unitId: unit_id,
      address: address ?? undefined,
    })),
    points: points.data.map(({ id, name, location_id, last_seen_at }) => ({
      id,
      name,
      locationId: location_id,
      connection: 'offline',
      lastSeenAt: last_seen_at === null ? null : new Date(last_seen_at),
    })),
  }
}

const toNewPoint = ({ point_id, point_name }: { point_id: string; point_name: string }): NewPoint => ({
  id: point_id,
  name: point_name,
})

export async function addLocation(location: NewLocation, pointNames: string[]): Promise<NewPoint[]> {
  const { data } = await supabase()
    .rpc('add_location', {
      location_name: location.name,
      location_type: location.type,
      point_names: pointNames,
      unit_id: location.unitId ?? undefined,
      address: location.address || undefined,
    })
    .throwOnError()
  return data.map(toNewPoint)
}

export async function addPoints(locationId: string, pointNames: string[]): Promise<NewPoint[]> {
  const { data } = await supabase()
    .rpc('add_points', { location_id: locationId, point_names: pointNames })
    .throwOnError()
  return data.map(toNewPoint)
}

export async function createCredentials(pin: string, pointIds: string[]): Promise<Credential[] | PinRefusal> {
  const { data: attempt } = await supabase().rpc('enter_pin', { pin }).throwOnError()
  const { data } = await supabase()
    .rpc('create_credentials', { pin_attempt: attempt, point_ids: pointIds })
    .throwOnError()
  const refusal = data.find(({ pin_answer }) => pin_answer !== 'correct')
  if (refusal) return refusal.pin_answer as PinRefusal
  return data.map(({ point_id, credential }) => ({ pointId: point_id, code: credential }))
}

export function watchConnection(
  pointId: string,
  callback: (connection: PointConnection, usedCredentialIds?: string[]) => void,
): () => void {
  return openPresence(supabase(), `point:${pointId}`, undefined, (channel) => {
    channel
      .on('presence', { event: 'sync' }, () => {
        const devices = Object.values(channel.presenceState<{ state: string; credentialId?: string }>()).flat()
        if (devices.length === 0) return callback('offline')
        callback(
          devices.some(({ state }) => state === 'watching') ? 'online' : 'paused',
          devices.flatMap(({ credentialId }) => credentialId ?? []),
        )
      })
      .subscribe((status) => {
        if (status !== 'SUBSCRIBED') callback('unknown')
      })
  })
}
