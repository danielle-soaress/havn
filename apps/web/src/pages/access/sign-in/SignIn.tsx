import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SIGN_IN_OPEN } from '@/domain/accounts/accounts-service.ts'
import AccessNotConnected from '@/pages/access/components/AccessNotConnected.tsx'
import AccessPage from '@/pages/access/components/AccessPage.tsx'
import PhotoPanel from '@/pages/access/components/PhotoPanel.tsx'
import { links } from '@/shared/lib/links.ts'
import busSmall from './assets/bus-small.webp'
import bus from './assets/bus.webp'
import SignInForm from './components/SignInForm.tsx'
import { readArrivalNotice } from './lib/arrivalNotice.ts'

function SignIn() {
  const { t } = useTranslation()
  const [arrivalNotice] = useState(() => readArrivalNotice(new URL(window.location.href)))

  useEffect(() => {
    if (arrivalNotice) window.history.replaceState(null, '', links.signIn)
  }, [arrivalNotice])

  return (
    <AccessPage
      showSignIn={false}
      panel={
        <PhotoPanel
          photo={{ wide: bus, small: busSmall }}
          photoClassName="object-[50%_45%] brightness-200 contrast-105"
          claim={t('common.claim')}
        />
      }
    >
      {SIGN_IN_OPEN ? (
        <SignInForm arrivalNotice={arrivalNotice} />
      ) : (
        <AccessNotConnected title={t('common.signIn')} />
      )}
    </AccessPage>
  )
}

export default SignIn
