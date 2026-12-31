import { IconContext, PauseIcon, QuestionMarkIcon, WifiSlashIcon, type Icon } from '@phosphor-icons/react'
import type { Interruption } from '@/domain/alerts/alerts.ts'
import IconCircle, { type IconCircleTone } from '@/shared/components/IconCircle.tsx'

const looks: Record<Interruption, { icon: Icon; tone: IconCircleTone }> = {
  offline: { icon: WifiSlashIcon, tone: 'bright' },
  paused: { icon: PauseIcon, tone: 'paused' },
  unknown: { icon: QuestionMarkIcon, tone: 'dashed' },
}

function InterruptionMark({ interruption }: { interruption: Interruption }) {
  return (
    <IconContext.Provider value={{ weight: 'bold' }}>
      <span className="absolute -right-2 -bottom-1.5 rounded-full bg-muted p-0.5">
        <IconCircle {...looks[interruption]} size="mark" />
      </span>
    </IconContext.Provider>
  )
}

export default InterruptionMark
