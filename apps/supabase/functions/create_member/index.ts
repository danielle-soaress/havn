import { createClient } from 'npm:@supabase/supabase-js@2.121.0'
import { corsHeaders } from 'npm:@supabase/supabase-js@2.121.0/cors'

type Refusal = 'not-an-admin' | 'email-taken' | 'invalid-email' | 'demo-limit' | 'unavailable'

const PASSWORD_LENGTH = 16
const EASY_TO_READ = 'abcdefghjkmnpqrstuvwxyz23456789'
const DEMO_LIMIT = 'PT403'

const statuses: Record<Refusal, number> = {
  'not-an-admin': 403,
  'email-taken': 409,
  'invalid-email': 422,
  'demo-limit': 403,
  unavailable: 503,
}

const accountRefusals: Record<string, Refusal> = {
  email_address_invalid: 'invalid-email',
  validation_failed: 'invalid-email',
}

const url = Deno.env.get('SUPABASE_URL')!
const withoutSession = { auth: { persistSession: false, autoRefreshToken: false } }
const havn = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, withoutSession)

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  try {
    return await createMember(request)
  } catch (error) {
    console.error(error)
    return refuse('unavailable')
  }
})

async function createMember(request: Request): Promise<Response> {
  const organizationId = await organizationOfAdmin(request)
  if (!organizationId) return refuse('not-an-admin')

  const { name, email } = await request.json()
  const password = temporaryPassword()
  const account = await openAccount({ email, password, organizationId })
  if ('refusal' in account) return refuse(account.refusal)

  const { error } = await havn.rpc('add_operator', {
    organization_id: organizationId,
    operator_id: account.id,
    operator_name: name,
  })
  if (error) {
    if (account.isNew) await havn.auth.admin.deleteUser(account.id)
    if (error.code !== DEMO_LIMIT) throw error
    return refuse('demo-limit')
  }
  return Response.json({ userId: account.id, password }, { status: 201, headers: corsHeaders })
}

async function organizationOfAdmin(request: Request): Promise<string | null> {
  const caller = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, {
    ...withoutSession,
    global: { headers: { Authorization: request.headers.get('Authorization') ?? '' } },
  })
  const { data, error, status } = await caller.rpc('managed_organization')
  if (error && status !== 401 && status !== 403) throw error
  return data
}

async function openAccount({
  email,
  password,
  organizationId,
}: {
  email: string
  password: string
  organizationId: string
}): Promise<{ id: string; isNew: boolean } | { refusal: Refusal }> {
  const { data, error } = await havn.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    app_metadata: { organization_id: organizationId },
  })
  if (data.user) return { id: data.user.id, isNew: true }
  if (error?.code === 'email_exists') return reopenAccount({ email, password, organizationId })

  const refusal = accountRefusals[error?.code ?? '']
  if (!refusal) throw error
  return { refusal }
}

async function reopenAccount({
  email,
  password,
  organizationId,
}: {
  email: string
  password: string
  organizationId: string
}): Promise<{ id: string; isNew: boolean } | { refusal: Refusal }> {
  const former = await havn.rpc('former_operator', { organization_id: organizationId, operator_email: email })
  if (former.error) throw former.error
  if (!former.data) return { refusal: 'email-taken' }

  const { error } = await havn.auth.admin.updateUserById(former.data, { password })
  if (error) throw error
  return { id: former.data, isNew: false }
}

function temporaryPassword(): string {
  const letters = Array.from(
    crypto.getRandomValues(new Uint32Array(PASSWORD_LENGTH)),
    (random) => EASY_TO_READ[random % EASY_TO_READ.length],
  )
  return letters.join('').match(/.{4}/g)!.join('-')
}

function refuse(refusal: Refusal): Response {
  return Response.json({ refusal }, { status: statuses[refusal], headers: corsHeaders })
}
