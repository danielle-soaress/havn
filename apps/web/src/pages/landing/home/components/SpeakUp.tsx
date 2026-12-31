import { useTranslation } from 'react-i18next'
import SiteContainer from '@/pages/landing/components/SiteContainer.tsx'
import SpokenTitle from '@/pages/landing/components/SpokenTitle.tsx'
import FounderQuote from './FounderQuote.tsx'

function SpeakUp() {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-10 py-20 lg:gap-20 lg:py-36">
      <SiteContainer>
        <SpokenTitle className="text-5xl md:text-7xl lg:text-[min(9.2vw,8.25rem)] lg:leading-[1]">
          {t('landing.home.problem.title')}
        </SpokenTitle>
      </SiteContainer>
      <SiteContainer className="grid gap-10 lg:grid-cols-[22.5rem_1fr] lg:gap-24">
        <p className="text-base text-muted-foreground lg:text-lg">{t('landing.home.problem.text')}</p>
        <FounderQuote />
      </SiteContainer>
    </div>
  )
}

export default SpeakUp
