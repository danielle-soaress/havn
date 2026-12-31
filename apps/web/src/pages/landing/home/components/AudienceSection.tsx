import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import SectionTitle from '@/pages/landing/components/SectionTitle.tsx'
import SiteContainer from '@/pages/landing/components/SiteContainer.tsx'
import Button from '@/shared/components/Button.tsx'
import Card from '@/shared/components/Card.tsx'
import { links } from '@/shared/lib/links.ts'
import { cn } from '@/shared/lib/utils.ts'
import CityPlaces from './CityPlaces.tsx'
import DetectorCode from './DetectorCode.tsx'
import './AudienceSection.css'

function AudienceCard({
  scene,
  sceneColor,
  title,
  text,
  action,
}: {
  scene: ReactNode
  sceneColor: string
  title: string
  text: string
  action: ReactNode
}) {
  return (
    <Card as="article" flush className="flex min-w-0 flex-col overflow-hidden">
      <div aria-hidden className={cn('relative isolate h-76 overflow-hidden select-none md:h-95', sceneColor)}>
        {scene}
      </div>
      <div className="flex flex-1 flex-col items-start gap-3 p-6 pt-7 md:p-10 md:pt-9">
        <h3 className="text-2xl leading-[1.15] font-bold lg:text-[2rem]">{title}</h3>
        <p className="max-w-115 text-base text-muted-foreground">{text}</p>
        <div className="mt-auto pt-4">{action}</div>
      </div>
    </Card>
  )
}

function AudienceSection() {
  const { t } = useTranslation()
  return (
    <section className="py-16 lg:py-22">
      <SiteContainer className="flex flex-col gap-8 lg:gap-12">
        <SectionTitle className="lg:text-center">{t('landing.home.audience.title')}</SectionTitle>
        <div className="grid gap-6 lg:grid-cols-2">
          <AudienceCard
            scene={<CityPlaces />}
            sceneColor="bg-brand-deep"
            title={t('landing.home.audience.organizations.title')}
            text={t('landing.home.audience.organizations.text')}
            action={
              <Button href={links.organizationSignUp} arrow>
                {t('common.signUpOrganization')}
              </Button>
            }
          />
          <AudienceCard
            scene={<DetectorCode />}
            sceneColor="bg-brand-ground"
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
