import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button.tsx'
import { links } from '@/shared/lib/links.ts'
import ClosingButterflies from './ClosingButterflies.tsx'

function ClosingSection() {
  const { t } = useTranslation()
  return (
    <section className="mx-auto w-full max-w-480 px-3 py-8 md:px-6 md:py-12">
      <div className="relative isolate flex h-170 flex-col items-center gap-6 overflow-hidden rounded-card bg-brand px-5 pt-14 text-center text-brand-ground md:h-191 md:pt-22">
        <h2 className="max-w-225 text-[2.75rem] leading-[1.04] font-bold tracking-[-0.035em] text-balance md:text-6xl md:leading-[1.04] lg:text-[4.75rem] lg:leading-[1.04]">
          {t('landing.home.closing.title')}
        </h2>
        <p className="text-lg leading-snug font-semibold text-balance md:text-xl">{t('landing.home.closing.text')}</p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Button href={links.organizationSignUp} arrow>
            {t('common.signUpOrganization')}
          </Button>
          <Button href={links.demoSignUp} variant="soft" className="bg-brand-ground/14 text-brand-ground">
            {t('landing.home.hero.action')}
          </Button>
        </div>
        <ClosingButterflies />
      </div>
    </section>
  )
}

export default ClosingSection
