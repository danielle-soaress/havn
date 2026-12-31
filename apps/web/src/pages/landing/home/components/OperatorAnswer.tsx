import { BellIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button.tsx'
import Card from '@/shared/components/Card.tsx'
import IconCircle from '@/shared/components/IconCircle.tsx'
import { cn } from '@/shared/lib/utils.ts'
import { hasReached, type StoryMoment } from '../lib/alertStory.ts'
import { alertPlace } from '../lib/places.ts'

function cursorPosition(moment: StoryMoment) {
  if (hasReached(moment, 'helpOnTheWay')) return 'translate-x-8 -translate-y-24 lg:translate-x-24 lg:-translate-y-44'
  if (hasReached(moment, 'operatorReaches')) return ''
  return 'translate-x-40 translate-y-24 opacity-0 lg:translate-x-80'
}

function OperatorAnswer({ moment }: { moment: StoryMoment }) {
  const { t } = useTranslation()
  const warning = hasReached(moment, 'centerWarns') && !hasReached(moment, 'operatorAttends')

  return (
    <div className="absolute inset-0 px-4 pt-20 lg:pt-32">
      <div className={cn('absolute inset-0 bg-background/80 transition-opacity duration-400', !warning && 'opacity-0')} />
      <div className="relative mx-auto max-w-104">
        <Card
          flush
          className={cn(
            'flex flex-col items-center px-5 pt-8 pb-5 text-center shadow-dialog transition duration-500 ease-out md:px-6 md:pb-6',
            !warning && 'translate-y-6 scale-96 opacity-0',
          )}
        >
          <IconCircle icon={BellIcon} tone="danger" size="xl" className="size-18 [&>svg]:size-8" />
          <p className="mt-5 text-2xl leading-tight font-bold tracking-[-0.02em] md:text-3xl">
            {t('monitoringCenter.notices.new')}
          </p>
          <Card level="tile" className="mt-5 flex w-full items-center justify-between gap-3 text-left">
            <span className="text-sm font-semibold">
              <span className="block text-base font-bold whitespace-nowrap">{alertPlace.camera}</span>
              {alertPlace.name}
            </span>
            <span className="text-3xl leading-tight font-bold tracking-[-0.03em] md:text-4xl">{alertPlace.time}</span>
          </Card>
          <Button
            variant="brand"
            size="sm"
            className={cn('mt-4 w-full transition duration-150', moment === 'operatorOpens' && 'scale-96')}
          >
            {t('monitoringCenter.viewAlert')}
          </Button>
        </Card>
        <span
          className={cn(
            'absolute bottom-0 left-3/5 flex items-start transition duration-1000 ease-in-out',
            cursorPosition(moment),
          )}
        >
          <svg viewBox="0 0 30 34" className="h-7 w-6">
            <path
              d="M3 3l8.5 25 4.6-10.4L27 13.6 3 3z"
              className="fill-foreground stroke-brand-ground"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </svg>
          <span className="mt-4.5 -ml-1 rounded-full bg-foreground px-3 py-1 text-xs font-bold text-brand-ground">
            Marina
          </span>
        </span>
      </div>
    </div>
  )
}

export default OperatorAnswer
