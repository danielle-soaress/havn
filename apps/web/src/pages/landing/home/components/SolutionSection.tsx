import { useTranslation } from 'react-i18next'
import SectionTitle from '@/pages/landing/components/SectionTitle.tsx'
import SiteContainer from '@/pages/landing/components/SiteContainer.tsx'
import Button from '@/shared/components/Button.tsx'
import { links } from '@/shared/lib/links.ts'
import LiveCenter from './LiveCenter.tsx'

function SolutionSection() {
  const { t } = useTranslation()
  return (
    <section className="flex flex-col gap-10 py-16 lg:gap-16 lg:py-24">
      <SiteContainer className="flex max-w-240 flex-col items-center gap-6 text-center">
        <SectionTitle className="text-balance">{t('landing.home.solution.title')}</SectionTitle>
        <p className="max-w-155 text-base text-balance text-muted-foreground lg:text-lg">
          {t('landing.home.solution.text')}
        </p>
        <Button href={links.useOrganizations} variant="soft">
          {t('landing.home.solution.action')}
        </Button>
      </SiteContainer>
      <div className="mx-auto w-full max-w-480 px-3 md:px-6">
        <LiveCenter />
      </div>
    </section>
  )
}

export default SolutionSection
