import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/ui/button.tsx'
import Tray from './Tray.tsx'

function SameCaseQuestion({ onSame, onAnother }: { onSame: () => void; onAnother: () => void }) {
  const { t } = useTranslation()

  return (
    <Tray title={t('monitoringCenter.alert.sameCaseQuestion')}>
      <Button variant="neutral" onClick={onAnother} className="h-10 rounded-full">
        {t('monitoringCenter.alert.anotherCase')}
      </Button>
      <Button onClick={onSame} className="h-10 rounded-full">
        {t('monitoringCenter.alert.sameCase')}
      </Button>
    </Tray>
  )
}

export default SameCaseQuestion
