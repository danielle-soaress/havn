import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button.tsx'
import Dialog, { DialogActions } from '@/shared/components/Dialog.tsx'

function EnableWarningsDialog({ onEnable }: { onEnable: () => void }) {
  const { t } = useTranslation()
  return (
    <Dialog
      layer="warning"
      title={t('monitoringCenter.enableWarnings.title')}
      description={t('monitoringCenter.enableWarnings.text')}
    >
      <DialogActions>
        <Button onClick={onEnable} className="max-sm:w-full">
          {t('monitoringCenter.enableWarnings.title')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default EnableWarningsDialog
