import { useTranslation } from 'react-i18next'
import wordmark from '@/shared/brand/havn-wordmark-lilac.svg'
import Photo from '@/shared/components/Photo.tsx'
import Button from '@/shared/components/Button.tsx'
import { links } from '@/shared/lib/links.ts'
import stationSmall from '../assets/station-small.webp'
import station from '../assets/station.webp'
import HandSignal from '@/pages/landing/components/HandSignal.tsx'

function HomeHero() {
  const { t } = useTranslation()
  return (
    <section className="home-hero relative isolate flex flex-col items-start gap-6 overflow-hidden rounded-card bg-brand-ground px-4 py-6 md:p-10">
      <div aria-hidden className="hero-scene absolute inset-0 -z-10 bg-brand">
        <Photo
          file={{ wide: station, small: stationSmall }}
          className="hero-photo size-full origin-bottom scale-130 object-cover object-[18%_50%] mix-blend-multiply brightness-140 contrast-110 lg:origin-bottom-left lg:object-center lg:brightness-150"
        />
        <div className="absolute inset-0 bg-linear-to-b from-brand-ground/75 via-brand-ground/35 via-45% to-brand-ground/88 to-75% lg:via-55% lg:to-brand-ground/55 lg:to-100%" />
        <div className="absolute inset-0 hidden bg-[radial-gradient(ellipse_50%_60%_at_0%_100%,color-mix(in_srgb,var(--brand-ground)_75%,transparent),transparent)] lg:block" />
      </div>
      <h1 className="home-hero-title hero-title w-full">
        <img src={wordmark} alt="Havn" className="h-auto w-full lg:h-full lg:object-contain" />
      </h1>
      <HandSignal className="home-hero-hand hero-hand -mt-12 w-64 self-center md:-mt-24 md:w-90 lg:absolute lg:-bottom-4 lg:left-1/2 lg:mt-0 lg:-translate-x-1/2" />
      <p className="home-hero-text hero-claim max-w-[26ch] text-2xl leading-[1.15] font-semibold tracking-[-0.01em] md:text-[2rem] lg:absolute lg:left-12">
        {t('common.claim')}
      </p>
      <Button href={links.demoSignUp} className="home-hero-action hero-action lg:absolute lg:right-12">
        {t('landing.home.hero.action')}
      </Button>
    </section>
  )
}

export default HomeHero
