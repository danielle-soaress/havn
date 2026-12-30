import { openPresence } from '@/shared/lib/presence.ts'
import { supabase } from '@/shared/lib/supabase.ts'
import type { PointConnection, PointsData } from './points.ts'

export async function loadPoints(): Promise<PointsData> {
  const [units, locations, points] = await Promise.all([
    supabase().from('units').select('id, name, parent_id').is('archived_at', null).order('name').throwOnError(),
    supabase()
      .from('locations')
      .select('id, name, unit_id, address')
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
    locations: locations.data.map(({ id, name, unit_id, address }) => ({
      id,
      name,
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

export function watchConnection(pointId: string, callback: (connection: PointConnection) => void): () => void {
  return openPresence(supabase(), `point:${pointId}`, undefined, (channel) => {
    channel
      .on('presence', { event: 'sync' }, () => {
        const devices = Object.values(channel.presenceState<{ state: string }>()).flat()
        if (devices.length === 0) return callback('offline')
        callback(devices.some(({ state }) => state === 'watching') ? 'online' : 'paused')
      })
      .subscribe((status) => {
        if (status !== 'SUBSCRIBED') callback('unknown')
      })
  })
}
