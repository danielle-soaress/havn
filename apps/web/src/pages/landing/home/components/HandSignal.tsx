import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/utils.ts'
import handImage from '../assets/hand-signal.webp'
import handVideo from '../assets/hand-signal.webm'
import { hasTransparentCorner } from '../lib/hasTransparentCorner.ts'

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

function HandSignal({ className }: { className?: string }) {
  const { t } = useTranslation()
  const [playing, setPlaying] = useState(false)

  return (
    <div
      role="img"
      aria-label={t('landing.home.hero.handDescription')}
      className={cn('relative aspect-4/5', className)}
    >
      <img src={handImage} alt="" className={cn('size-full object-contain', playing && 'invisible')} />
      {!reducedMotion && (
        <video
          src={handVideo}
          autoPlay
          loop
          muted
          playsInline
          onPlaying={(event) => setPlaying(hasTransparentCorner(event.currentTarget))}
          className={cn('absolute inset-0 size-full object-contain', !playing && 'invisible')}
        />
      )}
    </div>
  )
}

export default HandSignal
