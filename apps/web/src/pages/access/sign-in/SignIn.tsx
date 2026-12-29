import { useTranslation } from 'react-i18next'
import { SIGN_IN_OPEN } from '@/domain/accounts/accounts-service.ts'
import AccessComingSoon from '@/pages/access/components/AccessComingSoon.tsx'
import AccessPage from '@/pages/access/components/AccessPage.tsx'
import PhotoPanel from '@/pages/access/components/PhotoPanel.tsx'
import bus from './assets/bus.webp'
import SignInForm from './components/SignInForm.tsx'

function SignIn() {
  const { t } = useTranslation()
  return (
    <AccessPage
      showSignIn={false}
      panel={
        <PhotoPanel
          photo={bus}
          photoClassName="object-[50%_45%] brightness-200 contrast-105"
          claim={t('common.claim')}
        />
      }
    >
      {SIGN_IN_OPEN ? (
        <SignInForm />
      ) : (
        <AccessComingSoon title={t('common.signIn')} text={t('access.signIn.comingSoon')} />
      )}
    </AccessPage>
  )
}

export default SignIn
