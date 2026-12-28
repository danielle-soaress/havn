import { PlayIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import ComingSoon from '@/pages/landing/components/ComingSoon.tsx'
import PageHero from '@/pages/landing/components/PageHero.tsx'
import SectionTitle from '@/pages/landing/components/SectionTitle.tsx'
import SiteContainer from '@/pages/landing/components/SiteContainer.tsx'
import SitePage from '@/pages/landing/components/SitePage.tsx'
import Card from '@/shared/components/Card.tsx'
import street from './assets/street.webp'

function About() {
  const { t } = useTranslation()
  return (
    <SitePage
      current="about"
      hero={<PageHero title={t('landing.about.title')} photo={street} photoClassName="object-[50%_80%]" />}
    >
      <SiteContainer className="flex flex-col gap-16 py-16 md:gap-24 md:py-24">
        <p className="max-w-190 text-base text-muted-foreground md:text-lg">
          {t('landing.about.text')}
        </p>
        <section className="flex flex-col gap-8">
          <SectionTitle>{t('landing.about.pitch')}</SectionTitle>
          <figure className="flex flex-col gap-3">
            <Card flush className="grid aspect-video place-items-center">
              <span className="grid size-18 place-items-center rounded-full bg-muted">
                <PlayIcon aria-hidden weight="fill" className="ml-1 size-icon-xl" />
              </span>
            </Card>
            <figcaption className="text-sm text-muted-foreground">{t('landing.about.video')}</figcaption>
          </figure>
        </section>
        <div className="grid gap-6 md:grid-cols-3">
          <ComingSoon className="h-50" />
          <ComingSoon className="h-50" />
          <ComingSoon className="h-50" />
        </div>
      </SiteContainer>
    </SitePage>
  )
}

export default About
