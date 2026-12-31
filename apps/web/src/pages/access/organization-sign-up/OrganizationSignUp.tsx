import { ClockIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SIGN_UP_OPEN, requestOrganization } from '@/domain/accounts/accounts-service.ts'
import type { OrganizationSignUp as SignUp, SignUpFailure } from '@/domain/accounts/accounts.ts'
import AccessNotConnected from '@/pages/access/components/AccessNotConnected.tsx'
import AccessPage from '@/pages/access/components/AccessPage.tsx'
import OtherSignUpLink from '@/pages/access/components/OtherSignUpLink.tsx'
import PhotoPanel from '@/pages/access/components/PhotoPanel.tsx'
import LoadingScreen from '@/shared/components/LoadingScreen.tsx'
import Notice from '@/shared/components/Notice.tsx'
import { links } from '@/shared/lib/links.ts'
import { withTimeToRead } from '@/shared/lib/withTimeToRead.ts'
import trainsSmall from './assets/trains-small.webp'
import trains from './assets/trains.webp'
import SignUpForm from './components/SignUpForm.tsx'
import SignUpSent from './components/SignUpSent.tsx'

const APPROVAL_READING_MS = 6000

function OrganizationSignUp() {
  const { t } = useTranslation()
  const [creatingAccount, setCreatingAccount] = useState(false)
  const [failure, setFailure] = useState<SignUpFailure | null>(null)
  const [sent, setSent] = useState<SignUp | null>(null)

  async function createAccount(signUp: SignUp) {
    setCreatingAccount(true)
    setFailure(null)
    const result = await withTimeToRead(
      requestOrganization(signUp),
      APPROVAL_READING_MS,
      (result) => result !== 'requested',
    )
    if (result === 'requested') setSent(signUp)
    else setFailure(result)
    setCreatingAccount(false)
  }

  return (
    <>
      {creatingAccount && (
        <LoadingScreen
          description={t('access.creatingAccount')}
          notice={
            <Notice icon={ClockIcon} tone="brand">
              {t('access.organizationSignUp.approval')}
            </Notice>
          }
        />
      )}
      <AccessPage
        hidden={creatingAccount}
        showSignIn={SIGN_UP_OPEN && !sent}
        otherSignUp={
          <OtherSignUpLink href={links.demoSignUp} question={t('access.organizationSignUp.onlyTesting')}>
            {t('access.demoSignUp.title')}
          </OtherSignUpLink>
        }
        panel={
          <PhotoPanel
            photo={{ wide: trains, small: trainsSmall }}
            photoClassName="brightness-110 contrast-110"
            claim={t('common.callToAction')}
            className="min-h-90"
          />
        }
      >
        {!SIGN_UP_OPEN ? (
          <AccessNotConnected title={t('common.signUpOrganization')} />
        ) : sent ? (
          <SignUpSent organizationName={sent.organizationName} email={sent.email} />
        ) : (
          <SignUpForm failure={failure} onSubmit={createAccount} />
        )}
      </AccessPage>
    </>
  )
}

export default OrganizationSignUp
