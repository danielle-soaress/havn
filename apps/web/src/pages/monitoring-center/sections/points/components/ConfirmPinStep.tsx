import { useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { createCredentials } from '@/domain/points/points-service.ts'
import type { Credential, CredentialFailure } from '@/domain/points/points.ts'
import { rules } from '@/domain/rules.ts'
import Button from '@/shared/components/Button.tsx'
import { DialogActions } from '@/shared/components/Dialog.tsx'
import { PinField } from '@/shared/components/Field.tsx'

function ConfirmPinStep({
  pointIds,
  onCreated,
  onLater,
}: {
  pointIds: string[]
  onCreated: (credentials: Credential[]) => void
  onLater: () => void
}) {
  const { t } = useTranslation()
  const [pin, setPin] = useState('')
  const [failure, setFailure] = useState<CredentialFailure | null>(null)
  const [creating, setCreating] = useState(false)
  const pinField = useRef<HTMLInputElement>(null)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setCreating(true)
    const result = await createCredentials(pin, pointIds)
    if (typeof result !== 'string') return onCreated(result)
    setFailure(result)
    setPin('')
    setCreating(false)
    pinField.current?.focus()
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <div className="min-h-32 max-w-104">
        <PinField
          label={t('monitoringCenter.points.connect.pin')}
          hint={t('monitoringCenter.points.connect.pinHint')}
          error={failure ? t(`monitoringCenter.points.connect.failures.${failure}`, rules.pin) : undefined}
          length={rules.pin.length}
          ref={pinField}
          autoFocus
          required
          value={pin}
          onChange={(next) => {
            setPin(next)
            setFailure(null)
          }}
        />
      </div>
      <DialogActions
        back={
          <Button variant="ghost" size="sm" onClick={onLater}>
            {t('monitoringCenter.points.connect.later')}
          </Button>
        }
      >
        <Button type="submit" size="sm" disabled={creating || pin.length < rules.pin.length}>
          {creating
            ? t('monitoringCenter.points.connect.generating')
            : t('monitoringCenter.points.connect.generate', { count: pointIds.length })}
        </Button>
      </DialogActions>
    </form>
  )
}

export default ConfirmPinStep
