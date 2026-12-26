import { useTranslation } from 'react-i18next'
import ActionButton from '@/shared/components/ActionButton.tsx'
import ComingSoon from '@/pages/landing/components/ComingSoon.tsx'
import PageHero from '@/pages/landing/components/PageHero.tsx'
import SiteContainer from '@/pages/landing/components/SiteContainer.tsx'
import SitePage from '@/pages/landing/components/SitePage.tsx'
import { GITHUB_URL } from '@/shared/lib/links.ts'
import celebration from './assets/celebration.webp'

const steps = [1, 2, 3]

function Contribute() {
  const { t } = useTranslation()
  return (
    <SitePage
      current="contribute"
      hero={<PageHero title={t('landing.contribute.title')} photo={celebration} photoClassName="object-[50%_20%]" />}
    >
      <SiteContainer className="flex flex-col items-start gap-12 py-16 md:py-24">
        <ComingSoon className="h-40 max-w-190">{t('landing.contribute.howTo')}</ComingSoon>
        <ol className="grid w-full gap-6 md:grid-cols-3">
          {steps.map((step) => (
            <li key={step} className="flex flex-col gap-4">
              <span
                aria-hidden
                className="grid size-10 place-items-center rounded-full bg-brand font-semibold text-brand-ground"
              >
                {step}
              </span>
              <ComingSoon className="h-35" />
            </li>
          ))}
        </ol>
        <ActionButton href={GITHUB_URL} arrow>
          {t('common.viewOnGitHub')}
        </ActionButton>
      </SiteContainer>
    </SitePage>
  )
}

export default Contribute
