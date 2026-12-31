import { EnvelopeSimpleIcon } from '@phosphor-icons/react'
import { Trans, useTranslation } from 'react-i18next'
import { rules } from '@/domain/rules.ts'
import EmailNotReceived from '@/pages/access/components/EmailNotReceived.tsx'
import IconCircle from '@/shared/components/IconCircle.tsx'

function DemoSignUpSent({ email }: { email: string }) {
  const { t } = useTranslation()
  return (
    <>
      <div role="status">
        <IconCircle icon={EnvelopeSimpleIcon} tone="brand" size="xl" className="mb-4" />
        <h1 className="text-[2rem] leading-[1.15] font-bold">{t('access.demoSignUp.sentTitle')}</h1>
        <p className="mt-2 max-w-[72ch] text-pretty text-muted-foreground">
          <Trans
            i18nKey="access.demoSignUp.sentText"
            count={rules.signUp.linkValidHours}
            values={{ email }}
            components={{ email: <strong className="font-semibold break-words text-foreground" /> }}
            tOptions={{ interpolation: { escapeValue: true } }}
            shouldUnescape
          />
        </p>
      </div>
      <EmailNotReceived email={email} />
    </>
  )
}

export default DemoSignUpSent
