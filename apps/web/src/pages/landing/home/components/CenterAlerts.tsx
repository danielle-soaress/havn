import { BellIcon, CheckIcon, HeadsetIcon, XIcon, type Icon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import IconCircle, { type IconCircleTone } from '@/shared/components/IconCircle.tsx'
import { cn } from '@/shared/lib/utils.ts'
import { alertPlace, pastAlerts } from '../lib/places.ts'

type AlertLook = 'new' | 'mine' | 'ended' | 'dismissed'

const looks: Record<AlertLook, { icon: Icon; tone: IconCircleTone; text: string }> = {
  new: { icon: BellIcon, tone: 'danger', text: 'text-destructive' },
  mine: { icon: HeadsetIcon, tone: 'success', text: 'text-success' },
  ended: { icon: CheckIcon, tone: 'quiet', text: 'text-muted-foreground' },
  dismissed: { icon: XIcon, tone: 'quiet', text: 'text-muted-foreground' },
}

function CenterAlert({
  camera,
  place,
  time,
  look,
  last,
}: {
  camera: string
  place: string
  time: string
  look: AlertLook
  last?: boolean
}) {
  const { t } = useTranslation()
  const { icon, tone, text } = looks[look]
  const past = tone === 'quiet'

  return (
    <div className="relative flex gap-3 pb-6">
      {!last && <span className="absolute top-9.5 bottom-1 left-3.75 w-0.5 rounded-full bg-foreground/16" />}
      <IconCircle icon={icon} tone={tone} className="size-8 transition-colors duration-400 [&>svg]:size-4" />
      <div className={cn('min-w-0 flex-1 text-xs font-medium text-muted-foreground', !past && 'text-foreground')}>
        <p className="truncate text-sm leading-4 font-bold">{camera}</p>
        <p className="mt-1 truncate text-muted-foreground">{place}</p>
        <p className={cn('mt-1 flex justify-between gap-2 font-semibold whitespace-nowrap', text)}>
          {t(`monitoringCenter.alerts.${look}`)}
          <span className={cn('tabular-nums', !past && 'text-foreground')}>{time}</span>
        </p>
      </div>
    </div>
  )
}

function CenterAlerts({ arrived, attending }: { arrived: boolean; attending: boolean }) {
  return (
    <div>
      <div
        className={cn(
          'grid transition-[grid-template-rows,opacity] duration-600 ease-out',
          arrived ? 'grid-rows-[1fr]' : 'grid-rows-[0fr] opacity-0',
        )}
      >
        <div className="overflow-hidden">
          <CenterAlert
            camera={alertPlace.camera}
            place={`${alertPlace.name} · ${alertPlace.unit}`}
            time={alertPlace.time}
            look={attending ? 'mine' : 'new'}
          />
        </div>
      </div>
      {pastAlerts.map(({ status, ...alert }, index) => (
        <CenterAlert key={alert.time} {...alert} look={status} last={index === pastAlerts.length - 1} />
      ))}
    </div>
  )
}

export default CenterAlerts
