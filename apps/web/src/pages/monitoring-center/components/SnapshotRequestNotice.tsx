import { useTranslation } from 'react-i18next'
import type { SnapshotRequest } from '@/domain/alerts/alerts.ts'
import { Button } from '@/shared/components/ui/button.tsx'
import Tray from './Tray.tsx'

function SnapshotRequestNotice({ request, onRequest }: { request: SnapshotRequest; onRequest: () => void }) {
  const { t } = useTranslation()

  if (request === 'waiting') return <Tray role="status" title={t('monitoringCenter.alert.waitingSnapshot')} />

  return (
    <Tray role="status" title={t('monitoringCenter.alert.snapshotFailed')}>
      <Button variant="neutral" onClick={onRequest} className="h-10 rounded-full">
        {t('monitoringCenter.alert.requestAgain')}
      </Button>
    </Tray>
  )
}

export default SnapshotRequestNotice
