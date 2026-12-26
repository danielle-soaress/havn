import { CheckCircleIcon, XCircleIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import type { AlertOutcome } from '@/domain/alerts/alerts.ts'
import { Button } from '@/shared/components/ui/button.tsx'
import Tray from './Tray.tsx'

function CloseAlertForm({ onFinish, onBack }: { onFinish: (outcome: AlertOutcome) => void; onBack: () => void }) {
  const { t } = useTranslation()

  return (
    <div className="flex flex-col gap-2">
      <Tray title={t('monitoringCenter.alert.outcome')}>
        <Button variant="neutral" onClick={() => onFinish('dismissed')} className="h-10 rounded-full">
          <XCircleIcon aria-hidden className="size-5" />
          {t('monitoringCenter.alert.dismissed')}
        </Button>
        <Button onClick={() => onFinish('ended')} className="h-10 rounded-full">
          <CheckCircleIcon aria-hidden className="size-5" />
          {t('monitoringCenter.alert.ended')}
        </Button>
      </Tray>
      <Button autoFocus variant="ghost" onClick={onBack} className="h-10 rounded-full text-muted-foreground">
        {t('common.back')}
      </Button>
    </div>
  )
}

export default CloseAlertForm
