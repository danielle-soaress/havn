import { EnvelopeSimpleIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { DEMO_SIGN_UP_OPEN, createDemoAccount } from '@/domain/accounts/accounts-service.ts'
import type { DemoSignUp as SignUp } from '@/domain/accounts/accounts.ts'
import AccessComingSoon from '@/pages/access/components/AccessComingSoon.tsx'
import AccessPage from '@/pages/access/components/AccessPage.tsx'
import OtherSignUpLink from '@/pages/access/components/OtherSignUpLink.tsx'
import PhotoPanel from '@/pages/access/components/PhotoPanel.tsx'
import LoadingScreen from '@/shared/components/LoadingScreen.tsx'
import Notice from '@/shared/components/Notice.tsx'
import { links } from '@/shared/lib/links.ts'
import { withTimeToRead } from '@/shared/lib/withTimeToRead.ts'
import laptop from './assets/laptop.webp'
import DemoSignUpForm from './components/DemoSignUpForm.tsx'

const CONFIRMATION_READING_MS = 3000

function DemoSignUp() {
  const { t } = useTranslation()
  const [creatingAccount, setCreatingAccount] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)

  async function createAccount(signUp: SignUp) {
    setCreatingAccount(true)
    await withTimeToRead(createDemoAccount(signUp), CONFIRMATION_READING_MS)
    setSentTo(signUp.email)
    setCreatingAccount(false)
  }

  return (
    <>
      {creatingAccount && (
        <LoadingScreen
          description={t('access.creatingAccount')}
          notice={
            <Notice icon={EnvelopeSimpleIcon} tone="brand">
              {t('access.demoSignUp.confirmationNotice')}
            </Notice>
          }
        />
      )}
      <AccessPage
        hidden={creatingAccount}
        showSignIn={DEMO_SIGN_UP_OPEN && !sentTo}
        otherSignUp={
          <OtherSignUpLink href={links.organizationSignUp} question={t('access.demoSignUp.forOrganization')}>
            {t('common.signUpOrganization')}
          </OtherSignUpLink>
        }
        panel={
          <PhotoPanel
            photo={laptop}
            photoClassName="brightness-125 contrast-110"
            frameClassName="top-0 right-0 aspect-3/2 w-[max(106cqw,172cqh)] translate-x-[4%]"
            claim={t('access.demoSignUp.claim')}
            className="min-h-100"
          />
        }
      >
        {!DEMO_SIGN_UP_OPEN ? (
          <AccessComingSoon title={t('access.demoSignUp.title')} text={t('access.demoSignUp.comingSoon')} />
        ) : sentTo ? (
          <div role="status">
            <h1 className="text-[2rem] leading-[1.15] font-bold">{t('access.demoSignUp.sentTitle')}</h1>
            <p className="mt-2 text-muted-foreground">
              <Trans
                i18nKey="access.demoSignUp.sentText"
                values={{ email: sentTo }}
                components={{ email: <strong className="font-semibold break-words text-foreground" /> }}
                tOptions={{ interpolation: { escapeValue: true } }}
                shouldUnescape
              />
            </p>
          </div>
        ) : (
          <DemoSignUpForm onSubmit={createAccount} />
        )}
      </AccessPage>
    </>
  )
}

export default DemoSignUp
