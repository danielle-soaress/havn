import { useTranslation } from 'react-i18next'
import type { HandlingCheck } from '@/domain/alerts/alerts.ts'
import { Button } from '@/shared/components/ui/button.tsx'
import Tray from './Tray.tsx'

function HandlingNotice({ check, onConfirm }: { check: HandlingCheck; onConfirm: () => void }) {
  const { t } = useTranslation()

  if (check.type === 'returning') {
    return (
      <Tray
        role="status"
        title={t('monitoringCenter.alert.returning', { minutes: check.minutesLeft })}
        text={t('monitoringCenter.alert.returningText')}
      />
    )
  }

  return (
    <Tray title={t('monitoringCenter.alert.stillHandling')}>
      <Button variant="neutral" onClick={onConfirm} className="h-10 rounded-full">
        {t('monitoringCenter.alert.confirmHandling')}
      </Button>
    </Tray>
  )
}

export default HandlingNotice
