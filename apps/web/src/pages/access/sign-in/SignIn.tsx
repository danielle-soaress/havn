import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SIGN_IN_OPEN, readConfirmationLink } from '@/domain/accounts/accounts-service.ts'
import AccessNotConnected from '@/pages/access/components/AccessNotConnected.tsx'
import AccessPage from '@/pages/access/components/AccessPage.tsx'
import PhotoPanel from '@/pages/access/components/PhotoPanel.tsx'
import { links } from '@/shared/lib/links.ts'
import bus from './assets/bus.webp'
import SignInForm from './components/SignInForm.tsx'

function SignIn() {
  const { t } = useTranslation()
  const [confirmation] = useState(() => readConfirmationLink(new URL(window.location.href)))

  useEffect(() => {
    if (confirmation) window.history.replaceState(null, '', links.signIn)
  }, [confirmation])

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
        <SignInForm confirmation={confirmation} />
      ) : (
        <AccessNotConnected title={t('common.signIn')} />
      )}
    </AccessPage>
  )
}

export default SignIn
