import { isAuthRetryableFetchError } from '@supabase/supabase-js'
import { links } from '@/shared/lib/links.ts'
import { supabase } from '@/shared/lib/supabase.ts'
import type {
  CreatePasswordResult,
  Credentials,
  DemoSignUp,
  EmailConfirmation,
  OrganizationSignUp,
  SignedInUser,
  SignInResult,
  SignUpResult,
} from './accounts.ts'

const CONFIRMATION_LINK = 'confirmation'

const signInFailures: Record<string, SignInResult> = {
  invalid_credentials: 'wrong-credentials',
  email_not_confirmed: 'email-not-confirmed',
  over_request_rate_limit: 'too-many-attempts',
}

const signUpAnswers: Record<string, SignUpResult> = {
  user_already_exists: 'requested',
  email_address_invalid: 'invalid-email',
  over_email_send_rate_limit: 'too-many-attempts',
  over_request_rate_limit: 'too-many-attempts',
}

const createPasswordFailures: Record<string, CreatePasswordResult> = {
  same_password: 'same-password',
  weak_password: 'weak-password',
}

export async function signIn(credentials: Credentials): Promise<SignInResult> {
  const { error } = await supabase().auth.signInWithPassword(credentials)
  return error ? (signInFailures[error.code ?? ''] ?? 'unavailable') : 'signed-in'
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

export async function mustCreatePassword(): Promise<boolean> {
  const { data } = await supabase().rpc('must_create_password').throwOnError()
  return data
}

export async function createPassword(password: string): Promise<CreatePasswordResult> {
  const { error } = await supabase().auth.updateUser({ password })
  return error ? (createPasswordFailures[error.code ?? ''] ?? 'unavailable') : 'created'
}

export async function isAwaitingApproval(): Promise<boolean> {
  const { data } = await supabase()
    .from('organizations')
    .select('id')
    .eq('status', 'pending')
    .limit(1)
    .throwOnError()
  return data.length > 0
}

export function requestOrganization(signUp: OrganizationSignUp): Promise<SignUpResult> {
  return createAccount(signUp, {
    organization_name: signUp.organizationName,
    time_zone: signUp.timeZone,
    full_name: signUp.adminName,
  })
}

export function createDemoAccount(signUp: DemoSignUp): Promise<SignUpResult> {
  return createAccount(signUp, { demo_account: true, full_name: signUp.name })
}

async function createAccount({ email, password }: Credentials, data: object): Promise<SignUpResult> {
  const { error } = await supabase().auth.signUp({
    email,
    password,
    options: { emailRedirectTo: pageAfterConfirming(), data },
  })
  return error ? (signUpAnswers[error.code ?? ''] ?? 'unavailable') : 'requested'
}

export async function resendConfirmation(email: string): Promise<boolean> {
  const { error } = await supabase().auth.resend({
    type: 'signup',
    email,
    options: { emailRedirectTo: pageAfterConfirming() },
  })
  return !error
}

export function readConfirmationLink(address: URL): EmailConfirmation | null {
  if (!address.searchParams.has(CONFIRMATION_LINK)) return null
  return address.searchParams.has('error') ? 'link-expired' : 'confirmed'
}

function pageAfterConfirming(): string {
  return new URL(`${links.signIn}?${CONFIRMATION_LINK}`, window.location.origin).href
}
