import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button.tsx'

const otherServices = [
  { name: 'ambulance', number: '192' },
  { name: 'firefighters', number: '193' },
] as const

function EmergencyCalls({ onCall }: { onCall: (number: string) => void }) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-2.5">
      <Button href="tel:190" variant="danger" onClick={() => onCall('190')}>
        {t('monitoringCenter.alert.callPolice')} · 190
      </Button>
      <div className="grid grid-cols-2 gap-2.5">
        {otherServices.map(({ name, number }) => (
          <Button
            key={number}
            href={`tel:${number}`}
            variant="ghost"
            size="sm"
            onClick={() => onCall(number)}
          >
            {t(`monitoringCenter.alert.${name}`)} · {number}
          </Button>
        ))}
      </div>
    </div>
  )
}

export default EmergencyCalls
