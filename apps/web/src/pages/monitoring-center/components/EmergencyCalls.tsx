import { useTranslation } from 'react-i18next'
import { buttonVariants } from '@/shared/components/ui/button.tsx'
import { cn } from '@/shared/lib/utils.ts'

const otherServices = [
  { name: 'ambulance', number: '192' },
  { name: 'firefighters', number: '193' },
] as const

function EmergencyCalls({ onCall }: { onCall: (number: string) => void }) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-2.5">
      <a
        href="tel:190"
        onClick={() => onCall('190')}
        className={cn(
          buttonVariants(),
          'h-13 rounded-full bg-destructive text-base font-semibold text-brand-ground hover:bg-destructive/85',
        )}
      >
        {t('monitoringCenter.alert.callPolice')} · 190
      </a>
      <div className="grid grid-cols-2 gap-2.5">
        {otherServices.map(({ name, number }) => (
          <a
            key={number}
            href={`tel:${number}`}
            onClick={() => onCall(number)}
            className={cn(
              buttonVariants({ variant: 'ghost' }),
              'h-10 rounded-full font-semibold text-muted-foreground',
            )}
          >
            {t(`monitoringCenter.alert.${name}`)} · {number}
          </a>
        ))}
      </div>
    </div>
  )
}

export default EmergencyCalls
