import { useTranslation } from 'react-i18next'
import ActionButton from '@/shared/components/ActionButton.tsx'
import SectionTitle from '@/pages/landing/components/SectionTitle.tsx'
import SiteContainer from '@/pages/landing/components/SiteContainer.tsx'
import { links } from '@/shared/lib/links.ts'
import FloatingButterflies from './FloatingButterflies.tsx'

function SolutionSection() {
  const { t } = useTranslation()
  return (
    <section className="relative isolate py-20 lg:flex lg:min-h-svh lg:flex-col lg:justify-center lg:py-12">
      <FloatingButterflies />
      <SiteContainer className="flex max-w-206 flex-col items-center gap-6 text-center">
        <SectionTitle>{t('landing.home.solution.title')}</SectionTitle>
        <p className="text-base text-muted-foreground lg:text-lg">
          {t('landing.home.solution.text')}
        </p>
        <p className="text-xl leading-snug font-semibold text-brand-light lg:text-2xl">
          {t('landing.home.solution.callToAction')}
        </p>
        <ActionButton href={links.useOrganizations} variant="soft">
          {t('landing.home.solution.action')}
        </ActionButton>
      </SiteContainer>
    </section>
  )
}

export default SolutionSection
