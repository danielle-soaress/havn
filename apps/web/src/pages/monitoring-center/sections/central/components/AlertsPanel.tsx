import { useTranslation } from 'react-i18next'
import { alertsTimeline, canOpen, hasOpenAlerts, isHandledBy } from '@/domain/alerts/alerts-service.ts'
import type { Alert } from '@/domain/alerts/alerts.ts'
import { describePoint } from '@/domain/points/points-service.ts'
import type { Location, Point, Unit } from '@/domain/points/points.ts'
import type { AlertLimits } from '@/domain/settings/settings.ts'
import Card from '@/shared/components/Card.tsx'
import Panel from '@/shared/components/Panel.tsx'
import AlertItem from '../../../components/AlertItem.tsx'

function AlertsPanel({
  alerts,
  operatorId,
  units,
  locations,
  points,
  limits,
  onOpenAlert,
  className,
}: {
  alerts: Alert[]
  operatorId: string
  units: Unit[]
  locations: Location[]
  points: Point[]
  limits: AlertLimits
  onOpenAlert: (alert: Alert) => void
  className?: string
}) {
  const { t } = useTranslation()

  return (
    <Panel title={t('monitoringCenter.alerts.title')} className={className}>
      <div className="no-scrollbar relative -mx-2 flex min-h-0 flex-1 flex-col gap-7 xl:-mb-7 xl:overflow-y-auto xl:mask-b-from-[calc(100%-4.5rem)] xl:pb-10">
        {!hasOpenAlerts(alerts) && (
          <Card level="tile" className="shrink-0">
            <p className="text-base leading-5 font-bold">{t('monitoringCenter.alerts.empty')}</p>
            <p className="mt-1 text-sm text-balance text-muted-foreground">{t('monitoringCenter.alerts.keepOpen')}</p>
          </Card>
        )}
        <ol className="flex flex-col pt-2">
          {alertsTimeline(alerts).map((alert) => {
            const point = describePoint(alert.pointId, { points, locations, units })
            return (
              <AlertItem
                key={alert.id}
                alert={alert}
                pointName={point.name}
                place={point.place}
                limits={limits}
                mine={isHandledBy(alert, operatorId)}
                variant="timeline"
                onOpen={canOpen(alert, alerts, operatorId, points) ? () => onOpenAlert(alert) : undefined}
              />
            )
          })}
        </ol>
      </div>
    </Panel>
  )
}

export default AlertsPanel
