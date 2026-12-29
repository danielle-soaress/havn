import { isAuthRetryableFetchError } from '@supabase/supabase-js'
import { supabase } from '@/shared/lib/supabase.ts'
import { mockRequest } from './accounts-mock.ts'
import type { Credentials, DemoSignUp, OrganizationSignUp, SignedInUser, SignInResult } from './accounts.ts'

const failures: Record<string, SignInResult> = {
  invalid_credentials: 'wrong-credentials',
  email_not_confirmed: 'email-not-confirmed',
  over_request_rate_limit: 'too-many-attempts',
}

export async function signIn(credentials: Credentials): Promise<SignInResult> {
  const { error } = await supabase().auth.signInWithPassword(credentials)
  return error ? (failures[error.code ?? ''] ?? 'unavailable') : 'signed-in'
}

export async function signOut(): Promise<void> {
  await supabase().auth.signOut({ scope: 'local' })
}

export function onSignOut(callback: () => void): () => void {
  const { data } = supabase().auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT') callback()
  })
  return () => data.subscription.unsubscribe()
}

export async function loadSignedInUser(): Promise<SignedInUser | null> {
  const { data, error } = await supabase().auth.getSession()
  if (isAuthRetryableFetchError(error)) throw error
  if (!data.session) return null

  const { id, email = '' } = data.session.user
  const [memberships, profile] = await Promise.all([
    supabase()
      .from('memberships')
      .select('role, unit_id, organizations!inner(status)')
      .eq('user_id', id)
      .eq('organizations.status', 'approved')
      .throwOnError(),
    supabase().from('profiles').select('full_name').eq('id', id).maybeSingle().throwOnError(),
  ])
  if (memberships.data.length === 0) return null

  return {
    id,
    name: profile.data?.full_name ?? email,
    role: memberships.data.some(({ role }) => role === 'admin') ? 'admin' : 'operator',
    unitIds: memberships.data.map(({ unit_id }) => unit_id),
  }
}

export function requestOrganization(_signUp: OrganizationSignUp): Promise<void> {
  return mockRequest()
}

export function createDemoAccount(_signUp: DemoSignUp): Promise<void> {
  return mockRequest()
}

export function resendConfirmation(_email: string): Promise<void> {
  return mockRequest()
}
