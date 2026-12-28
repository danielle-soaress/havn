import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import ActionButton from '@/shared/components/ActionButton.tsx'
import Modal from './Modal.tsx'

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
    <Modal
      title={t('monitoringCenter.settings.operators.remove.title', { name })}
      description={t('monitoringCenter.settings.operators.remove.text')}
      onClose={onClose}
    >
      <div className="flex justify-end gap-2">
        <ActionButton type="button" variant="ghost" size="sm" onClick={onClose}>
          {t('common.cancel')}
        </ActionButton>
        <ActionButton type="button" size="sm" disabled={sending} onClick={() => void remove()}>
          {t('monitoringCenter.settings.operators.remove.action')}
        </ActionButton>
      </div>
    </Modal>
  )
}

export default RemoveOperatorDialog
