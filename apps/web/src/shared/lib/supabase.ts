import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from './database.types.ts'

const url = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const SUPABASE_CONFIGURED = Boolean(url && publishableKey)

let client: SupabaseClient<Database> | undefined

export function supabase(): SupabaseClient<Database> {
  client ??= createClient<Database>(url, publishableKey, {
    auth: { storageKey: 'havn-monitoring-center', flowType: 'pkce', detectSessionInUrl: false },
  })
  return client
}
