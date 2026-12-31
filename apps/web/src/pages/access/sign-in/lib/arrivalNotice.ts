import { readConfirmationLink } from '@/domain/accounts/accounts-service.ts'
import type { EmailConfirmation } from '@/domain/accounts/accounts.ts'
import { SIGN_IN_REQUIRED } from '@/shared/lib/links.ts'

export type ArrivalNotice = EmailConfirmation | typeof SIGN_IN_REQUIRED

export function readArrivalNotice(address: URL): ArrivalNotice | null {
  if (address.searchParams.has(SIGN_IN_REQUIRED)) return SIGN_IN_REQUIRED
  return readConfirmationLink(address)
}
