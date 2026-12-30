import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { resendConfirmation } from '@/domain/accounts/accounts-service.ts'
import type { NewAccount } from '@/domain/accounts/accounts.ts'
import Button from '@/shared/components/Button.tsx'

function ResendConfirmation({ email, newAccount }: { email: string; newAccount?: NewAccount }) {
  const { t } = useTranslation()
  const [resend, setResend] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')

  async function resendEmail() {
    setResend('sending')
    setResend((await resendConfirmation(email, newAccount)) ? 'sent' : 'failed')
  }

  return (
    <Button variant="soft" size="sm" disabled={resend === 'sending' || resend === 'sent'} onClick={resendEmail}>
      {t(`access.resendConfirmation.${resend}`)}
    </Button>
  )
}

export default ResendConfirmation
