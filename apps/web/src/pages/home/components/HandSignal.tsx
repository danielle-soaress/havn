import { useState } from 'react'
import { cn } from '@/shared/lib/utils.ts'
import handImage from '../assets/hand-signal.webp'
import handVideo from '../assets/hand-signal.webm'
import { hasTransparentCorner } from '../lib/hasTransparentCorner.ts'

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

function HandSignal({ className }: { className?: string }) {
  const [playing, setPlaying] = useState(false)

  return (
    <div
      role="img"
      aria-label="Mão fazendo o Signal for Help: a mão aberta dobra o polegar sobre a palma e os dedos se fecham sobre ele, com os pontos da mão detectados"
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
