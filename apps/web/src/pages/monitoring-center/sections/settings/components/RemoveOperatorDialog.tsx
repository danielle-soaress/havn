import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button.tsx'
import Dialog, { DialogActions } from '@/shared/components/Dialog.tsx'

function RemoveOperatorDialog({
  name,
  onRemove,
  onClose,
}: {
  name: string
  onRemove: () => Promise<void>
  onClose: () => void
}) {
  const { t } = useTranslation()
  const [sending, setSending] = useState(false)

  async function remove() {
    setSending(true)
    await onRemove()
  }

  return (
    <Dialog
      title={t('monitoringCenter.settings.operators.remove.title', { name })}
      description={t('monitoringCenter.settings.operators.remove.text')}
      onClose={onClose}
    >
      <DialogActions>
        <Button variant="ghost" size="sm" onClick={onClose}>
          {t('common.cancel')}
        </Button>
        <Button size="sm" disabled={sending} onClick={() => void remove()}>
          {t('monitoringCenter.settings.operators.remove.action')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default RemoveOperatorDialog
