import { useTranslation } from 'react-i18next'
import type { NewAccount } from '@/domain/accounts/accounts.ts'
import ResendConfirmation from '@/pages/access/components/ResendConfirmation.tsx'
import TextLink from '@/shared/components/TextLink.tsx'
import { links } from '@/shared/lib/links.ts'

function EmailNotReceived({ email, newAccount }: { email: string; newAccount: NewAccount }) {
  const { t } = useTranslation()
  return (
    <>
      <p className="max-w-[72ch] text-pretty text-muted-foreground">{t('access.emailNotReceived.text')}</p>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-4">
        <ResendConfirmation email={email} newAccount={newAccount} />
        <TextLink href={links.signIn}>{t('access.emailNotReceived.backToSignIn')}</TextLink>
      </div>
    </>
  )
}

export default EmailNotReceived
