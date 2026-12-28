import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button.tsx'
import Tray from './Tray.tsx'

function SameCaseQuestion({ onSame, onAnother }: { onSame: () => void; onAnother: () => void }) {
  const { t } = useTranslation()

  return (
    <Tray title={t('monitoringCenter.alert.sameCaseQuestion')}>
      <Button variant="neutral" onClick={onAnother} size="sm">
        {t('monitoringCenter.alert.anotherCase')}
      </Button>
      <Button variant="brand" onClick={onSame} size="sm">
        {t('monitoringCenter.alert.sameCase')}
      </Button>
    </Tray>
  )
}

export default SameCaseQuestion
