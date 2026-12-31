import { useTranslation } from 'react-i18next'
import PageHero from '@/pages/landing/components/PageHero.tsx'
import SiteContainer from '@/pages/landing/components/SiteContainer.tsx'
import SitePage from '@/pages/landing/components/SitePage.tsx'
import streetSmall from '../assets/street-small.webp'
import street from '../assets/street.webp'
import Promises from './components/Promises.tsx'

function About() {
  const { t } = useTranslation()
  return (
    <SitePage
      current="about"
      hero={<PageHero title={t('landing.about.title')} photo={{ wide: street, small: streetSmall }} photoClassName="object-[50%_80%]" />}
    >
      <SiteContainer className="py-16 md:py-24">
        <p className="max-w-190 text-base text-muted-foreground md:text-lg">{t('landing.about.text')}</p>
      </SiteContainer>
      <Promises />
    </SitePage>
  )
}

export default About
