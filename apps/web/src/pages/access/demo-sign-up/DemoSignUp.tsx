import { EnvelopeSimpleIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SIGN_UP_OPEN, createDemoAccount } from '@/domain/accounts/accounts-service.ts'
import type { DemoSignUp as SignUp, SignUpFailure } from '@/domain/accounts/accounts.ts'
import AccessNotConnected from '@/pages/access/components/AccessNotConnected.tsx'
import AccessPage from '@/pages/access/components/AccessPage.tsx'
import OtherSignUpLink from '@/pages/access/components/OtherSignUpLink.tsx'
import PhotoPanel from '@/pages/access/components/PhotoPanel.tsx'
import LoadingScreen from '@/shared/components/LoadingScreen.tsx'
import Notice from '@/shared/components/Notice.tsx'
import { links } from '@/shared/lib/links.ts'
import { withTimeToRead } from '@/shared/lib/withTimeToRead.ts'
import laptopSmall from './assets/laptop-small.webp'
import laptop from './assets/laptop.webp'
import DemoSignUpForm from './components/DemoSignUpForm.tsx'
import DemoSignUpSent from './components/DemoSignUpSent.tsx'

const CONFIRMATION_READING_MS = 3000

function DemoSignUp() {
  const { t } = useTranslation()
  const [creatingAccount, setCreatingAccount] = useState(false)
  const [failure, setFailure] = useState<SignUpFailure | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)

  async function createAccount(signUp: SignUp) {
    setCreatingAccount(true)
    setFailure(null)
    const result = await withTimeToRead(
      createDemoAccount(signUp),
      CONFIRMATION_READING_MS,
      (result) => result !== 'requested',
    )
    if (result === 'requested') setSentTo(signUp.email)
    else setFailure(result)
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
        showSignIn={SIGN_UP_OPEN && !sentTo}
        otherSignUp={
          <OtherSignUpLink href={links.organizationSignUp} question={t('access.demoSignUp.forOrganization')}>
            {t('common.signUpOrganization')}
          </OtherSignUpLink>
        }
        panel={
          <PhotoPanel
            photo={{ wide: laptop, small: laptopSmall }}
            photoClassName="brightness-125 contrast-110"
            frameClassName="top-0 right-0 aspect-3/2 w-[max(106cqw,172cqh)] translate-x-[4%]"
            claim={t('access.demoSignUp.claim')}
            className="min-h-100"
          />
        }
      >
        {!SIGN_UP_OPEN ? (
          <AccessNotConnected title={t('access.demoSignUp.title')} />
        ) : sentTo ? (
          <DemoSignUpSent email={sentTo} />
        ) : (
          <DemoSignUpForm failure={failure} onSubmit={createAccount} />
        )}
      </AccessPage>
    </>
  )
}

export default DemoSignUp
