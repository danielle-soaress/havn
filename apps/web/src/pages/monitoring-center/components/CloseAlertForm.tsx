import { CheckCircleIcon, XCircleIcon } from '@phosphor-icons/react'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import type { AlertOutcome } from '@/domain/alerts/alerts.ts'
import { Button } from '@/shared/components/ui/button.tsx'

function CloseAlertForm({ onFinish, onBack }: { onFinish: (outcome: AlertOutcome) => void; onBack: () => void }) {
  const { t } = useTranslation()
  const questionId = useId()

  return (
    <div className="flex flex-col gap-2">
      <div role="group" aria-labelledby={questionId} className="rounded-[1.75rem] bg-muted px-3 pt-5 pb-3">
        <p id={questionId} className="mb-4 text-center text-lg leading-tight font-bold">
          {t('monitoringCenter.alert.outcome')}
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Button
            onClick={() => onFinish('dismissed')}
            className="h-10 rounded-full bg-muted-foreground/36 font-semibold hover:bg-muted-foreground/50"
          >
            <XCircleIcon aria-hidden className="size-5" />
            {t('monitoringCenter.alert.dismissed')}
          </Button>
          <Button onClick={() => onFinish('ended')} className="h-10 rounded-full font-semibold">
            <CheckCircleIcon aria-hidden className="size-5" />
            {t('monitoringCenter.alert.ended')}
          </Button>
        </div>
      </div>
      <Button
        autoFocus
        variant="ghost"
        onClick={onBack}
        className="h-13 rounded-full text-base font-semibold text-muted-foreground"
      >
        {t('common.back')}
      </Button>
    </div>
  )
}

export default CloseAlertForm
