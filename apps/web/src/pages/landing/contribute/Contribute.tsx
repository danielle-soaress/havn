import { useTranslation } from 'react-i18next'
import PageHero from '@/pages/landing/components/PageHero.tsx'
import SectionTitle from '@/pages/landing/components/SectionTitle.tsx'
import SiteContainer from '@/pages/landing/components/SiteContainer.tsx'
import SitePage from '@/pages/landing/components/SitePage.tsx'
import celebrationSmall from './assets/celebration-small.webp'
import celebration from './assets/celebration.webp'
import HavnBanner from './components/HavnBanner.tsx'
import HowToContribute from './components/HowToContribute.tsx'
import RepositoryRules from './components/RepositoryRules.tsx'

function Contribute() {
  const { t } = useTranslation()
  return (
    <SitePage
      current="contribute"
      hero={<PageHero title={t('landing.contribute.title')} photo={{ wide: celebration, small: celebrationSmall }} photoClassName="object-[50%_20%]" />}
    >
      <SiteContainer className="flex flex-col items-start gap-16 py-16 md:gap-24 md:py-24">
        <section className="grid w-full items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col gap-6">
            <SectionTitle>{t('landing.contribute.purpose.title')}</SectionTitle>
            <div className="flex flex-col gap-4 text-base text-muted-foreground md:text-lg">
              <p>{t('landing.contribute.purpose.signal')}</p>
              <p>{t('landing.contribute.purpose.havn')}</p>
            </div>
          </div>
          <HavnBanner className="order-first lg:order-none" />
        </section>
        <HowToContribute />
        <RepositoryRules />
      </SiteContainer>
    </SitePage>
  )
}

export default Contribute
