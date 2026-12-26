import { useTranslation } from 'react-i18next'
import ActionButton from '@/shared/components/ActionButton.tsx'
import ComingSoon from '@/pages/landing/components/ComingSoon.tsx'
import PageHero from '@/pages/landing/components/PageHero.tsx'
import SectionTitle from '@/pages/landing/components/SectionTitle.tsx'
import SiteContainer from '@/pages/landing/components/SiteContainer.tsx'
import SitePage from '@/pages/landing/components/SitePage.tsx'
import { links } from '@/shared/lib/links.ts'
import subway from './assets/subway.webp'

function Use() {
  const { t } = useTranslation()
  return (
    <SitePage current="use" hero={<PageHero title={t('landing.use.title')} photo={subway} />}>
      <SiteContainer className="grid gap-16 py-16 md:py-24 lg:grid-cols-2">
        <section id="organizations" className="flex scroll-mt-8 flex-col items-start gap-6">
          <SectionTitle>{t('landing.use.organizations.title')}</SectionTitle>
          <p className="text-base text-muted-foreground md:text-lg">
            {t('landing.use.organizations.text')}
          </p>
          <ComingSoon className="h-60">{t('landing.use.organizations.howTo')}</ComingSoon>
          <ActionButton href={links.organizationSignUp} arrow>
            {t('common.signUpOrganization')}
          </ActionButton>
        </section>
        <section id="developers" className="flex scroll-mt-8 flex-col items-start gap-6">
          <SectionTitle>{t('landing.use.developers.title')}</SectionTitle>
          <p className="text-base text-muted-foreground md:text-lg">
            {t('landing.use.developers.text')}
          </p>
          <div className="flex h-60 w-full flex-col gap-4 rounded-lg bg-brand-ground p-6">
            <div aria-hidden className="flex gap-2">
              <span className="size-2.5 rounded-full bg-muted" />
              <span className="size-2.5 rounded-full bg-muted" />
              <span className="size-2.5 rounded-full bg-muted" />
            </div>
            <ComingSoon className="flex-1">{t('landing.use.developers.howTo')}</ComingSoon>
          </div>
          <ActionButton href={links.detector} variant="soft">
            {t('common.viewOnGitHub')}
          </ActionButton>
        </section>
      </SiteContainer>
    </SitePage>
  )
}

export default Use
