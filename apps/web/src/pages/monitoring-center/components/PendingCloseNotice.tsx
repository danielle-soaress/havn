import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button.tsx'
import Tray from './Tray.tsx'

function PendingCloseNotice({ operatorName, onContinue }: { operatorName?: string; onContinue: () => void }) {
  const { t } = useTranslation()
  const title = operatorName
    ? t('monitoringCenter.alert.leftOpen', { name: operatorName })
    : t('monitoringCenter.alerts.pending_close')

  return (
    <Tray title={title}>
      <Button variant="brand" onClick={onContinue} size="sm">
        {t('monitoringCenter.alert.continue')}
      </Button>
    </Tray>
  )
}

export default PendingCloseNotice
