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
  onRemove: () => Promise<boolean>
  onClose: () => void
}) {
  const { t } = useTranslation()
  const [status, setStatus] = useState<'asking' | 'removing' | 'failed'>('asking')

  async function remove() {
    setStatus('removing')
    if (!(await onRemove())) setStatus('failed')
  }

  return (
    <Dialog
      title={t('monitoringCenter.settings.operators.remove.title', { name })}
      description={t('monitoringCenter.settings.operators.remove.text')}
      onClose={onClose}
    >
      <p role="alert" className="min-h-10 text-sm text-destructive">
        {status === 'failed' && t('monitoringCenter.settings.operators.remove.failed')}
      </p>
      <DialogActions>
        <Button variant="ghost" size="sm" onClick={onClose}>
          {t('common.cancel')}
        </Button>
        <Button size="sm" disabled={status === 'removing'} onClick={() => void remove()}>
          {t('monitoringCenter.settings.operators.remove.action')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default RemoveOperatorDialog
