import { BellIcon, HandIcon, LockKeyIcon, SirenIcon, VideoCameraIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import SectionTitle from '@/pages/landing/components/SectionTitle.tsx'

const steps = [
  { icon: HandIcon, name: 'signal' },
  { icon: VideoCameraIcon, name: 'camera' },
  { icon: BellIcon, name: 'alert' },
  { icon: SirenIcon, name: 'response' },
] as const

function HowItWorksSection() {
  const { t } = useTranslation()
  return (
    <section className="flex flex-col gap-8 py-16 lg:min-h-svh lg:justify-center lg:gap-12 lg:py-12">
      <SectionTitle>{t('landing.home.howItWorks.title')}</SectionTitle>
      <ol className="grid lg:grid-cols-4 lg:gap-6 lg:pt-4">
        {steps.map(({ icon: StepIcon, name }, index) => (
          <li key={name} className="flow-step relative flex flex-col gap-3">
            <span className="flow-badge mb-2 grid size-16 place-items-center rounded-full">
              <StepIcon aria-hidden className="size-7 text-brand-light" />
            </span>
            <h3 className="text-xl leading-snug font-bold">{t(`landing.home.howItWorks.steps.${name}.title`)}</h3>
            <p className="text-sm text-muted-foreground">{t(`landing.home.howItWorks.steps.${name}.text`)}</p>
            {index < steps.length - 1 && (
              <div aria-hidden className="relative mb-2 h-12 lg:static lg:mb-0 lg:h-0">
                <div className="flow-link">
                  <span className="flow-fill" />
                </div>
              </div>
            )}
          </li>
        ))}
      </ol>
      <p className="flex items-start gap-3 text-sm text-muted-foreground">
        <LockKeyIcon aria-hidden className="mt-px size-5 shrink-0 text-brand-light" />
        {t('landing.home.howItWorks.privacy')}
      </p>
    </section>
  )
}

export default HowItWorksSection
