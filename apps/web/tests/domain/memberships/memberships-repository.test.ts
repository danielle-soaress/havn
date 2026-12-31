import { FunctionsFetchError, FunctionsHttpError } from '@supabase/supabase-js'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { addOperator } from '@/domain/memberships/memberships-repository'
import { supabase } from '@/shared/lib/supabase'

vi.mock('@/shared/lib/supabase')

const invoke = vi.fn()
const ana = { name: 'Ana', email: 'ana@example.com' }

const refusedWith = (refusal: string) => ({
  data: null,
  error: new FunctionsHttpError(Response.json({ refusal }, { status: 409 })),
})

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(supabase).mockReturnValue({ functions: { invoke } } as unknown as ReturnType<typeof supabase>)
})

describe('addOperator', () => {
  it('brings the new operator and the password to send', async () => {
    invoke.mockResolvedValue({ data: { userId: 'ana', password: 'temporary' }, error: null })
    expect(await addOperator(ana)).toEqual({
      operator: { ...ana, userId: 'ana', role: 'operator', awaitingFirstAccess: true },
      temporaryPassword: 'temporary',
    })
    expect(invoke).toHaveBeenCalledExactlyOnceWith('create_member', expect.objectContaining({ body: ana }))
  })

  it.each([
    ['email-taken', 'email-taken'],
    ['invalid-email', 'invalid-email'],
    ['demo-limit', 'demo-limit'],
    ['not-an-admin', 'unavailable'],
  ])('answers the refusal %s with %s', async (refusal, result) => {
    invoke.mockResolvedValue(refusedWith(refusal))
    expect(await addOperator(ana)).toBe(result)
  })

  it('answers when the server cannot be reached', async () => {
    invoke.mockResolvedValue({ data: null, error: new FunctionsFetchError(new Error('offline')) })
    expect(await addOperator(ana)).toBe('unavailable')
  })
})
