import { ArrowsClockwiseIcon, WarningCircleIcon, WifiSlashIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import NoticeDialog from '@/shared/components/NoticeDialog.tsx'
import type { ActionFailure } from '../hooks/useAlerts.ts'

function ActionFailureDialog({ failure, onClose }: { failure: ActionFailure; onClose: () => void }) {
  const { t } = useTranslation()

  if (failure.type !== 'unavailable') {
    return (
      <NoticeDialog
        tone="neutral"
        icon={failure.type === 'changed' ? ArrowsClockwiseIcon : WarningCircleIcon}
        title={t(`monitoringCenter.failures.${failure.type}.title`)}
        action={t(`monitoringCenter.failures.${failure.type}.action`)}
        onAction={onClose}
      >
        <p className="mt-2 text-base text-muted-foreground">{t(`monitoringCenter.failures.${failure.type}.text`)}</p>
      </NoticeDialog>
    )
  }

  return (
    <NoticeDialog
      tone="neutral"
      icon={WifiSlashIcon}
      title={t(`monitoringCenter.failures.${failure.action}.title`)}
      action={t(`monitoringCenter.failures.${failure.action}.action`)}
      onAction={failure.retry}
      onClose={onClose}
    >
      <p className="mt-2 text-base text-muted-foreground">{t(`monitoringCenter.failures.${failure.action}.text`)}</p>
    </NoticeDialog>
  )
}

export default ActionFailureDialog
