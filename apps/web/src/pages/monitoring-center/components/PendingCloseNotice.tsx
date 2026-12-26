import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/ui/button.tsx'

function PendingCloseNotice({ operatorName, onContinue }: { operatorName?: string; onContinue: () => void }) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-4 rounded-[1.75rem] bg-card px-3 pt-5 pb-3">
      <p className="text-center text-lg leading-tight font-bold text-balance">
        {operatorName
          ? t('monitoringCenter.alert.leftOpen', { name: operatorName })
          : t('monitoringCenter.alerts.pending_close')}
      </p>
      <Button onClick={onContinue} className="h-10 rounded-full font-semibold">
        {t('monitoringCenter.alert.continue')}
      </Button>
    </div>
  )
}

export default PendingCloseNotice
