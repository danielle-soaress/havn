import { CheckCircleIcon, XCircleIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import type { AlertOutcome } from '@/domain/alerts/alerts.ts'
import Button from '@/shared/components/Button.tsx'
import Tray from './Tray.tsx'

function CloseAlertForm({ onFinish, onBack }: { onFinish: (outcome: AlertOutcome) => void; onBack: () => void }) {
  const { t } = useTranslation()

  return (
    <div className="flex flex-col gap-2">
      <Tray title={t('monitoringCenter.alert.outcome')}>
        <Button variant="neutral" size="sm" icon={XCircleIcon} onClick={() => onFinish('dismissed')}>
          {t('monitoringCenter.alert.dismissed')}
        </Button>
        <Button variant="brand" size="sm" icon={CheckCircleIcon} onClick={() => onFinish('ended')}>
          {t('monitoringCenter.alert.ended')}
        </Button>
      </Tray>
      <Button autoFocus variant="ghost" size="sm" onClick={onBack}>
        {t('common.back')}
      </Button>
    </div>
  )
}

export default CloseAlertForm
