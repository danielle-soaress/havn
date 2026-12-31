import { ArrowDownIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import type { Alert } from '@/domain/alerts/alerts.ts'
import { groupByLocation } from '@/domain/points/points-service.ts'
import type { AlertLimits } from '@/domain/settings/settings.ts'
import Button from '@/shared/components/Button.tsx'
import Card from '@/shared/components/Card.tsx'
import { formatAgo } from '@/shared/lib/time.ts'
import { useArrivals } from '../hooks/useArrivals.ts'
import { useScrollEdges } from '../hooks/useScrollEdges.ts'
import AlertItem from './AlertItem.tsx'

export interface WaitingAlert {
  alert: Alert
  pointName: string
  place: string
  locationId?: string
  locationName?: string
}

function WaitingAlerts({
  inHands,
  sameLocation,
  others,
  openedId,
  now,
  limits,
  onOpenAlert,
}: {
  inHands?: WaitingAlert
  sameLocation: WaitingAlert[]
  others: WaitingAlert[]
  openedId: string
  now: Date
  limits: AlertLimits
  onOpenAlert: (alert: Alert) => void
}) {
  const { t } = useTranslation()
  const ids = others.map(({ alert }) => alert.id)
  const { ref, edges } = useScrollEdges<HTMLUListElement>(ids.join())
  const arrived = useArrivals(ids, !edges.after)
  const groups = groupByLocation(others)

  const showNewest = () => {
    const newest = groups.findIndex((group) => group.some(({ alert }) => alert.id === arrived.at(-1)))
    ref.current?.children[newest]?.scrollIntoView({ block: 'end' })
  }

  const openable = ({ alert, pointName, place }: WaitingAlert) => (
    <AlertItem
      key={alert.id}
      alert={alert}
      pointName={pointName}
      place={place}
      limits={limits}
      waited={alert.status === 'new' ? formatAgo(alert.createdAt, now) : undefined}
      variant="waiting"
      selected={alert.id === openedId}
      onOpen={() => onOpenAlert(alert)}
    />
  )

  return (
    <Card
      as="aside"
      flush
      aria-label={t('monitoringCenter.alerts.title')}
      className="relative overflow-hidden max-xl:p-5 xl:min-h-0"
    >
      <div className="flex flex-col gap-7 xl:absolute xl:inset-0 xl:pt-7">
        {inHands && inHands.alert.id !== openedId && (
          <section className="flex shrink-0 flex-col gap-3.5 xl:px-5">
            <h2 className="px-2 text-base leading-5 font-bold">{t('monitoringCenter.alerts.mine')}</h2>
            <ul>{openable(inHands)}</ul>
          </section>
        )}
        {sameLocation.length > 0 && (
          <section className="no-scrollbar flex shrink-0 flex-col gap-3.5 xl:max-h-2/5 xl:overflow-y-auto xl:px-5">
            <h2 className="px-2 text-base leading-5 font-bold">{t('monitoringCenter.alerts.sameLocation')}</h2>
            <ul className="flex flex-col gap-3">{sameLocation.map(openable)}</ul>
          </section>
        )}
        <section className="flex min-h-0 flex-col gap-3 xl:flex-1">
          <h2 className="flex shrink-0 justify-between px-2 text-base leading-5 font-bold xl:px-7">
            {t('monitoringCenter.alerts.waiting')}
            {others.length > 0 && <span className="text-destructive">{others.length}</span>}
          </h2>
          {others.length > 0 ? (
            <ul
              ref={ref}
              className="flex min-h-0 flex-col gap-3 motion-safe:scroll-smooth xl:mr-2 xl:flex-1 xl:scroll-pb-20 xl:overflow-y-auto xl:pr-3 xl:pb-20 xl:pl-5 xl:[scrollbar-color:color-mix(in_oklch,var(--foreground)_32%,transparent)_transparent] xl:[scrollbar-width:thin]"
            >
              {inHands
                ? groups.map(([first, ...rest]) => (
                    <AlertItem
                      key={first.alert.id}
                      alert={first.alert}
                      pointName={first.locationName ?? first.pointName}
                      place={
                        rest.length > 0
                          ? t('monitoringCenter.alerts.cameraCount', { count: rest.length + 1 })
                          : first.pointName
                      }
                      limits={limits}
                      waited={formatAgo(first.alert.createdAt, now)}
                      variant="waiting"
                    />
                  ))
                : others.map(openable)}
            </ul>
          ) : (
            <p className="px-2 text-sm text-muted-foreground xl:px-7">{t('monitoringCenter.alerts.noneWaiting')}</p>
          )}
        </section>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-22 justify-center bg-linear-to-t from-card from-20% to-transparent pt-7 pb-5 xl:flex">
        {arrived.length > 0 && (
          <Button
            variant="danger"
            size="sm"
            icon={ArrowDownIcon}
            onClick={showNewest}
            className="pointer-events-auto"
          >
            {t('monitoringCenter.alerts.arrived', { count: arrived.length })}
          </Button>
        )}
      </div>
    </Card>
  )
}

export default WaitingAlerts
