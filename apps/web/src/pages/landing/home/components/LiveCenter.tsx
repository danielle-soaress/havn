import { BuildingsIcon, CaretDownIcon, MapPinIcon, type Icon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import Card from '@/shared/components/Card.tsx'
import { cn } from '@/shared/lib/utils.ts'
import { useAlertStory } from '../hooks/useAlertStory.ts'
import { useOnScreen } from '@/pages/landing/hooks/useOnScreen.ts'
import { hasReached } from '../lib/alertStory.ts'
import { alertPlace, centerPlaces, type CameraStatus, type Place } from '../lib/places.ts'
import CenterAlerts from './CenterAlerts.tsx'
import CenterMenu from './CenterMenu.tsx'
import OperatorAnswer from './OperatorAnswer.tsx'
import PlaceCard from './PlaceCard.tsx'
import './LiveCenter.css'

function withAlert(place: Place, status: CameraStatus): Place {
  if (place.name !== alertPlace.name) return place
  return {
    ...place,
    cameras: place.cameras.map((camera) => (camera.name === alertPlace.camera ? { ...camera, status } : camera)),
  }
}

function CenterFilter({ icon: FilterIcon, label }: { icon: Icon; label: string }) {
  return (
    <span className="hidden h-10 items-center gap-2.5 rounded-full bg-muted px-4 text-xs font-semibold whitespace-nowrap md:flex">
      <FilterIcon className="size-4" />
      {label}
      <CaretDownIcon className="size-3 opacity-70" />
    </span>
  )
}

function LiveCenter() {
  const { t } = useTranslation()
  const { ref, onScreen } = useOnScreen<HTMLDivElement>()
  const moment = useAlertStory(onScreen)
  const arrived = hasReached(moment, 'signalArrives')
  const attending = hasReached(moment, 'operatorAttends')
  const urgent = arrived && !attending
  const cameraCount = centerPlaces.flatMap((place) => place.cameras).length

  return (
    <div
      ref={ref}
      role="img"
      aria-label={t('landing.home.solution.centerDescription')}
      className={cn(
        'relative h-140 overflow-hidden rounded-card px-4 pt-8 transition-colors duration-900 md:px-10 lg:h-175 lg:pt-16 xl:px-30',
        urgent ? 'bg-destructive' : 'bg-brand',
      )}
    >
      <div inert className="relative flex h-full overflow-hidden rounded-t-card bg-sidebar shadow-dialog lg:pt-2 lg:pr-2">
        <CenterMenu alertCount={urgent ? 1 : 0} />
        <div className="flex min-w-0 flex-1 flex-col gap-5 rounded-t-card bg-background px-4 pt-6 lg:gap-7 lg:px-8 lg:pt-9">
          <div className="flex items-center justify-between gap-4">
            <p className="text-xl leading-tight font-bold tracking-[-0.02em] md:text-3xl">
              {t('monitoringCenter.sections.central.title')}
            </p>
            <CenterFilter icon={BuildingsIcon} label={t('monitoringCenter.points.allUnits')} />
          </div>
          <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-[1fr_16.25rem]">
            <Card flush className="flex min-w-0 flex-col gap-3 rounded-b-none p-4 lg:p-5.5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-base leading-tight font-bold">{t('monitoringCenter.points.title')}</p>
                  <p className="mt-2 flex items-baseline gap-2 text-4xl leading-tight font-bold tracking-[-0.04em] lg:mt-3 lg:text-5xl">
                    {cameraCount}
                    <span className="text-sm font-semibold tracking-normal text-muted-foreground">
                      {t('monitoringCenter.ofTotal', { total: cameraCount })}
                    </span>
                  </p>
                </div>
                <CenterFilter icon={MapPinIcon} label={t('monitoringCenter.points.allLocations')} />
              </div>
              {centerPlaces.map((place) => (
                <PlaceCard
                  key={place.name}
                  place={withAlert(place, attending ? 'acknowledged' : arrived ? 'new' : 'online')}
                />
              ))}
            </Card>
            <Card flush className="hidden min-w-0 flex-col gap-5 rounded-b-none p-5.5 lg:flex">
              <p className="text-base leading-tight font-bold">{t('monitoringCenter.alerts.title')}</p>
              <CenterAlerts arrived={arrived} attending={attending} />
            </Card>
          </div>
        </div>
        <OperatorAnswer moment={moment} />
      </div>
    </div>
  )
}

export default LiveCenter
