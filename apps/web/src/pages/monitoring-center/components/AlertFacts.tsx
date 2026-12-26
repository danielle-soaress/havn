import { useTranslation } from 'react-i18next'
import { showsBothTimes } from '@/domain/alerts/alerts-service.ts'
import type { Alert, GpsPosition } from '@/domain/alerts/alerts.ts'
import { formatTimeWithSeconds } from '@/shared/lib/time.ts'

function AlertFacts({ alert, address, gps }: { alert: Alert; address?: string; gps: GpsPosition | null }) {
  const { t } = useTranslation()
  const facts = [
    showsBothTimes(alert) && { label: t('monitoringCenter.alert.detected'), value: formatTimeWithSeconds(alert.detectedAt) },
    { label: t('monitoringCenter.alert.received'), value: formatTimeWithSeconds(alert.createdAt) },
    address && { label: t('monitoringCenter.alert.address'), value: address },
    gps && {
      label: t('monitoringCenter.alert.gps'),
      value: `${gps.latitude.toFixed(5)}, ${gps.longitude.toFixed(5)}`,
    },
  ].filter((fact) => !!fact)

  return (
    <dl className="flex flex-wrap gap-x-10 gap-y-3">
      {facts.map(({ label, value }) => (
        <div key={label}>
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="text-base font-bold tabular-nums select-text">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

export default AlertFacts
