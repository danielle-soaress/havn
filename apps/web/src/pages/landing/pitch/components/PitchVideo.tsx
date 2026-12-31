import { PlayIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import wordmark from '@/shared/brand/havn-wordmark.svg'
import './PitchVideo.css'

function PitchVideo() {
  const { t } = useTranslation()
  return (
    <div className="mx-auto w-full max-w-480 px-3 pt-3 pb-10 md:px-6 md:pt-6 md:pb-16">
      <figure className="rounded-card bg-brand p-3 select-none md:p-8 lg:p-12">
        <div className="pitch-screen flex aspect-4/5 flex-col items-center justify-center gap-8 rounded-card sm:aspect-video md:gap-10">
          <img src={wordmark} alt="" className="h-auto w-3/5 sm:w-2/5" />
          <span
            aria-hidden
            className="pitch-play grid size-20 place-items-center rounded-full bg-brand text-brand-ground md:size-28 lg:size-32"
          >
            <PlayIcon weight="fill" className="ml-[5%] size-1/2" />
          </span>
          <figcaption className="text-lg font-semibold md:text-2xl">{t('landing.pitch.video')}</figcaption>
        </div>
      </figure>
    </div>
  )
}

export default PitchVideo
