import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SIGN_UP_OPEN } from '@/domain/accounts/accounts-service.ts'
import AccessComingSoon from '@/pages/access/components/AccessComingSoon.tsx'
import AccessPage from '@/pages/access/components/AccessPage.tsx'
import SignUpForm from './components/SignUpForm.tsx'
import SignUpSent from './components/SignUpSent.tsx'

function OrganizationSignUp() {
  const { t } = useTranslation()
  const [sent, setSent] = useState<{ organizationName: string; email: string } | null>(null)

  if (!SIGN_UP_OPEN) {
    return (
      <AccessPage showSignIn={false}>
        <div className="mx-auto w-full max-w-140 pt-12 md:pt-30">
          <AccessComingSoon
            title={t('common.signUpOrganization')}
            text={t('access.organizationSignUp.comingSoon')}
          />
        </div>
      </AccessPage>
    )
  }

  return (
    <AccessPage showSignIn={!sent}>{sent ? <SignUpSent {...sent} /> : <SignUpForm onSent={setSent} />}</AccessPage>
  )
}

export default OrganizationSignUp
