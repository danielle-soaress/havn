import { ClockIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ORGANIZATION_SIGN_UP_OPEN, requestOrganization } from '@/domain/accounts/accounts-service.ts'
import type { OrganizationSignUp as SignUp, SignUpFailure } from '@/domain/accounts/accounts.ts'
import AccessComingSoon from '@/pages/access/components/AccessComingSoon.tsx'
import AccessPage from '@/pages/access/components/AccessPage.tsx'
import OtherSignUpLink from '@/pages/access/components/OtherSignUpLink.tsx'
import PhotoPanel from '@/pages/access/components/PhotoPanel.tsx'
import LoadingScreen from '@/shared/components/LoadingScreen.tsx'
import Notice from '@/shared/components/Notice.tsx'
import { links } from '@/shared/lib/links.ts'
import { withTimeToRead } from '@/shared/lib/withTimeToRead.ts'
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
        showSignIn={ORGANIZATION_SIGN_UP_OPEN && !sent}
        otherSignUp={
          <OtherSignUpLink href={links.demoSignUp} question={t('access.organizationSignUp.onlyTesting')}>
            {t('access.demoSignUp.title')}
          </OtherSignUpLink>
        }
        panel={
          <PhotoPanel
            photo={trains}
            photoClassName="brightness-110 contrast-110"
            claim={t('common.callToAction')}
            className="min-h-90"
          />
        }
      >
        {!ORGANIZATION_SIGN_UP_OPEN ? (
          <AccessComingSoon
            title={t('common.signUpOrganization')}
            text={t('access.organizationSignUp.comingSoon')}
          />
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
