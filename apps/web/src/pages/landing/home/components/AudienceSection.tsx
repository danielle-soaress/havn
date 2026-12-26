import { BuildingsIcon, CodeIcon, type Icon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import symbol from '@/shared/brand/havn-symbol-lilac.svg'
import ActionButton from '@/shared/components/ActionButton.tsx'
import SectionTitle from '@/pages/landing/components/SectionTitle.tsx'
import SiteContainer from '@/pages/landing/components/SiteContainer.tsx'
import { links } from '@/shared/lib/links.ts'

function AudienceCard({
  icon: CardIcon,
  title,
  text,
  action,
}: {
  icon: Icon
  title: string
  text: string
  action: ReactNode
}) {
  return (
    <article className="flex h-full flex-col gap-4 rounded-lg bg-card p-6 xl:p-12">
      <span className="mb-2 grid size-14 place-items-center rounded-full bg-muted">
        <CardIcon aria-hidden className="size-7 text-brand-light" />
      </span>
      <h3 className="text-2xl leading-[1.15] font-bold lg:text-[2rem]">{title}</h3>
      <p className="text-base text-muted-foreground">{text}</p>
      <div className="mt-auto pt-6">{action}</div>
    </article>
  )
}

function AudienceSection() {
  const { t } = useTranslation()
  return (
    <section className="audience-glow py-16 lg:flex lg:min-h-svh lg:flex-col lg:justify-center lg:py-12">
      <SiteContainer className="flex flex-col gap-8 lg:gap-12">
        <SectionTitle className="lg:text-center">{t('landing.home.audience.title')}</SectionTitle>
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_minmax(0,18.75rem)_1fr] lg:gap-6">
          <AudienceCard
            icon={BuildingsIcon}
            title={t('landing.home.audience.organizations.title')}
            text={t('landing.home.audience.organizations.text')}
            action={
              <ActionButton href={links.organizationSignUp} arrow>
                {t('common.signUpOrganization')}
              </ActionButton>
            }
          />
          <div className="relative mx-auto w-full max-w-75 px-6 lg:px-0">
            <span aria-hidden className="absolute inset-x-[8%] top-[12%] bottom-[6%] rounded-full bg-brand opacity-35 blur-3xl" />
            <img src={symbol} alt={t('landing.home.audience.symbolDescription')} className="relative h-auto w-full" />
          </div>
          <AudienceCard
            icon={CodeIcon}
            title={t('landing.home.audience.developers.title')}
            text={t('landing.home.audience.developers.text')}
            action={
              <ActionButton href={links.useDevelopers} variant="soft">
                {t('landing.home.audience.developers.action')}
              </ActionButton>
            }
          />
        </div>
      </SiteContainer>
    </section>
  )
}

export default AudienceSection
