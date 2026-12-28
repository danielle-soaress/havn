import { BuildingsIcon, CodeIcon, type Icon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import symbol from '@/shared/brand/havn-symbol-lilac.svg'
import Button from '@/shared/components/Button.tsx'
import SectionTitle from '@/pages/landing/components/SectionTitle.tsx'
import SiteContainer from '@/pages/landing/components/SiteContainer.tsx'
import Card from '@/shared/components/Card.tsx'
import IconCircle from '@/shared/components/IconCircle.tsx'
import { links } from '@/shared/lib/links.ts'

function AudienceCard({
  icon,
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
    <Card as="article" flush className="flex h-full flex-col gap-4 p-6 xl:p-12">
      <IconCircle icon={icon} tone="neutral" size="xl" className="mb-2 text-brand-light" />
      <h3 className="text-2xl leading-[1.15] font-bold lg:text-[2rem]">{title}</h3>
      <p className="text-base text-muted-foreground">{text}</p>
      <div className="mt-auto pt-6">{action}</div>
    </Card>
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
              <Button href={links.organizationSignUp} arrow>
                {t('common.signUpOrganization')}
              </Button>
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
              <Button href={links.useDevelopers} variant="soft">
                {t('landing.home.audience.developers.action')}
              </Button>
            }
          />
        </div>
      </SiteContainer>
    </section>
  )
}

export default AudienceSection
