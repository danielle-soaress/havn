import { LockKeyIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import SectionTitle from '@/pages/landing/components/SectionTitle.tsx'
import AlertMomentIcon, { type AlertMoment } from './AlertMomentIcon.tsx'

const steps: AlertMoment[] = ['signal', 'confirmation', 'alert', 'response']

function HowItWorksSection() {
  const { t } = useTranslation()
  return (
    <section className="flex flex-col gap-12 py-16 lg:min-h-svh lg:justify-center lg:gap-16 lg:py-12">
      <SectionTitle>{t('landing.home.howItWorks.title')}</SectionTitle>
      <ol className="alert-timeline">
        {steps.map((step) => (
          <li key={step} className={`alert-moment alert-moment-${step}`}>
            <span aria-hidden className="alert-track">
              <span className="alert-track-fill" />
            </span>
            <span aria-hidden className="alert-dot">
              <span className="alert-dot-fill" />
            </span>
            <AlertMomentIcon moment={step} />
            <div className="alert-moment-text">
              <h3 className="text-3xl leading-tight font-bold tracking-[-0.01em] lg:text-4xl">
                {t(`landing.home.howItWorks.steps.${step}.title`)}
              </h3>
              <p className="mt-2 text-lg leading-snug text-balance text-muted-foreground">
                {t(`landing.home.howItWorks.steps.${step}.text`)}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <p className="flex items-center gap-3 text-lg font-semibold text-brand-light lg:justify-center">
        <LockKeyIcon aria-hidden weight="fill" className="size-icon-lg shrink-0" />
        {t('landing.home.howItWorks.privacy')}
      </p>
    </section>
  )
}

export default HowItWorksSection
