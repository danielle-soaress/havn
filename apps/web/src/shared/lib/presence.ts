import type { RealtimeChannel, SupabaseClient } from '@supabase/supabase-js'
import type { Database } from './database.types.ts'

const leaving = new Map<string, Promise<unknown>>()

export function openPresence(
  client: SupabaseClient<Database>,
  topic: string,
  presenceKey: string | undefined,
  start: (channel: RealtimeChannel) => void,
): () => void {
  let channel: RealtimeChannel | undefined
  let left = false

  void Promise.resolve(leaving.get(topic)).then(() => {
    if (left) return
    channel = client.channel(topic, {
      config: { private: true, ...(presenceKey && { presence: { key: presenceKey } }) },
    })
    start(channel)
  })

  return () => {
    left = true
    if (channel) leaving.set(topic, client.removeChannel(channel))
  }
}
