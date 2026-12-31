import { FunctionsHttpError } from '@supabase/supabase-js'
import { supabase } from '@/shared/lib/supabase.ts'
import type { AddOperatorFailure, AddOperatorResult, Membership, NewOperator, Role } from './memberships.ts'

const TIMEOUT_MS = 5_000

const CREATE_ACCOUNT_TIMEOUT_MS = 20_000

const refusals: Record<string, AddOperatorFailure> = {
  'email-taken': 'email-taken',
  'invalid-email': 'invalid-email',
  'demo-limit': 'demo-limit',
}

const timeout = () => AbortSignal.timeout(TIMEOUT_MS)

export async function loadMemberships(): Promise<Membership[]> {
  const { data } = await supabase().rpc('list_operators').abortSignal(timeout()).throwOnError()
  return data.map(({ user_id, full_name, email, role, awaiting_first_access }) => ({
    userId: user_id,
    name: full_name,
    email,
    role: role as Role,
    awaitingFirstAccess: awaiting_first_access,
  }))
}

export async function addOperator({ name, email }: NewOperator): Promise<AddOperatorResult> {
  const { data, error } = await supabase().functions.invoke<{ userId: string; password: string }>('create_member', {
    body: { name, email },
    timeout: CREATE_ACCOUNT_TIMEOUT_MS,
  })
  if (data) {
    return {
      operator: { userId: data.userId, name, email, role: 'operator', awaitingFirstAccess: true },
      temporaryPassword: data.password,
    }
  }
  if (!(error instanceof FunctionsHttpError)) return 'unavailable'
  const { refusal } = await (error.context as Response).json()
  return refusals[refusal] ?? 'unavailable'
}

export async function removeOperator(userId: string): Promise<void> {
  await supabase().rpc('remove_operator', { operator_id: userId }).abortSignal(timeout()).throwOnError()
}
