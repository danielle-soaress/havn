import { useTranslation } from 'react-i18next'
import PageHero from '@/pages/landing/components/PageHero.tsx'
import SiteContainer from '@/pages/landing/components/SiteContainer.tsx'
import SitePage from '@/pages/landing/components/SitePage.tsx'
import Button from '@/shared/components/Button.tsx'
import { links } from '@/shared/lib/links.ts'
import subwaySmall from './assets/subway-small.webp'
import subway from './assets/subway.webp'
import AlertPicture from './components/AlertPicture.tsx'
import CodePicture from './components/CodePicture.tsx'
import WayToUse from './components/WayToUse.tsx'

function Use() {
  const { t } = useTranslation()
  return (
    <SitePage current="use" hero={<PageHero title={t('landing.use.title')} photo={{ wide: subway, small: subwaySmall }} />}>
      <SiteContainer className="grid gap-16 py-16 md:py-24 lg:grid-cols-2 lg:gap-x-16 lg:gap-y-6">
        <WayToUse
          id="organizations"
          title={t('landing.use.organizations.title')}
          text={t('landing.use.organizations.text')}
          picture={<AlertPicture />}
          action={
            <Button href={links.organizationSignUp} arrow>
              {t('common.signUpOrganization')}
            </Button>
          }
        />
        <WayToUse
          id="developers"
          title={t('landing.use.developers.title')}
          text={t('landing.use.developers.text')}
          picture={<CodePicture />}
          action={
            <Button href={links.detector} variant="soft">
              {t('common.viewOnGitHub')}
            </Button>
          }
        />
      </SiteContainer>
    </SitePage>
  )
}

export default Use
