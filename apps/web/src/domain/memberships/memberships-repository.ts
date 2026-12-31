import { supabase } from '@/shared/lib/supabase.ts'
import type { Membership, Role } from './memberships.ts'

const TIMEOUT_MS = 5_000

const timeout = () => AbortSignal.timeout(TIMEOUT_MS)

export async function loadMemberships(): Promise<Membership[]> {
  const { data } = await supabase().rpc('list_operators').abortSignal(timeout()).throwOnError()
  return data.map(({ user_id, full_name, email, role }) => ({
    userId: user_id,
    name: full_name,
    email,
    role: role as Role,
  }))
}

export async function removeOperator(userId: string): Promise<void> {
  await supabase().rpc('remove_operator', { operator_id: userId }).abortSignal(timeout()).throwOnError()
}
