import { PlayIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import wordmark from '@/shared/brand/havn-wordmark.svg'
import Button from '@/shared/components/Button.tsx'
import { links } from '@/shared/lib/links.ts'
import './PitchVideo.css'

function PitchVideo() {
  const { t } = useTranslation()
  const [watching, setWatching] = useState(false)
  return (
    <div className="mx-auto w-full max-w-480 px-3 pt-3 pb-10 md:px-6 md:pt-6 md:pb-16">
      <div className="rounded-card bg-brand p-3 md:p-8 lg:p-12">
        <div className="pitch-screen aspect-video overflow-hidden rounded-card">
          {watching ? (
            <iframe
              ref={(player) => player?.focus()}
              src={links.pitchPlayer}
              title={t('landing.pitch.player')}
              allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              className="size-full border-0"
            />
          ) : (
            <Button
              variant="ghost"
              onClick={() => setWatching(true)}
              className="size-full flex-col gap-4 rounded-card text-foreground focus-visible:ring-offset-0 focus-visible:ring-inset sm:gap-8 md:gap-10"
            >
              <img src={wordmark} alt="" className="h-auto w-2/5" />
              <span
                aria-hidden
                className="pitch-play grid size-14 place-items-center rounded-full bg-brand text-brand-ground sm:size-20 md:size-28 lg:size-32"
              >
                <PlayIcon weight="fill" className="ml-[5%] size-1/2" />
              </span>
              <span className="text-base sm:text-lg md:text-2xl">{t('landing.pitch.watch')}</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

export default PitchVideo
