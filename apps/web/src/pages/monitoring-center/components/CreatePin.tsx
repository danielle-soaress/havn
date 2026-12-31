import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { createPin, isEasyPin } from '@/domain/pin/pin-service.ts'
import { rules } from '@/domain/rules.ts'
import Button from '@/shared/components/Button.tsx'
import { PinField } from '@/shared/components/Field.tsx'
import FirstAccessPage from './FirstAccessPage.tsx'

function CreatePin({
  notice,
  onCreated,
  onSignOut,
}: {
  notice: ReactNode
  onCreated: () => void
  onSignOut: () => void
}) {
  const { t } = useTranslation()
  const [pin, setPin] = useState('')
  const [repeated, setRepeated] = useState('')
  const [pinError, setPinError] = useState<string>()
  const [repeatedError, setRepeatedError] = useState<string>()
  const [creating, setCreating] = useState(false)
  const pinField = useRef<HTMLInputElement>(null)
  const repeatedField = useRef<HTMLInputElement>(null)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (isEasyPin(pin)) {
      pinField.current?.select()
      return setPinError(t('monitoringCenter.createPin.failures.easy-pin'))
    }
    if (pin !== repeated) {
      setRepeated('')
      repeatedField.current?.focus()
      return setRepeatedError(t('monitoringCenter.createPin.different'))
    }
    setCreating(true)
    const result = await createPin(pin)
    if (result === 'created') return onCreated()
    setRepeatedError(t(`monitoringCenter.createPin.failures.${result}`))
    setCreating(false)
  }

  return (
    <FirstAccessPage
      title={t('monitoringCenter.createPin.title')}
      text={t('monitoringCenter.createPin.text')}
      notice={notice}
      onSignOut={onSignOut}
    >
      <form onSubmit={submit} className="mt-8 flex flex-col">
        <div className="min-h-32">
          <PinField
            label={t('monitoringCenter.createPin.pin', { length: rules.pin.length })}
            hint={t('monitoringCenter.createPin.hint')}
            error={pinError}
            ref={pinField}
            length={rules.pin.length}
            autoFocus
            required
            value={pin}
            onChange={(next) => {
              setPin(next)
              setPinError(undefined)
            }}
          />
        </div>
        <div className="min-h-32">
          <PinField
            label={t('monitoringCenter.createPin.repeat')}
            error={repeatedError}
            ref={repeatedField}
            length={rules.pin.length}
            required
            value={repeated}
            onChange={(next) => {
              setRepeated(next)
              setRepeatedError(undefined)
            }}
          />
        </div>
        <Button type="submit" disabled={creating}>
          {t(creating ? 'monitoringCenter.createPin.submitting' : 'monitoringCenter.createPin.submit')}
        </Button>
      </form>
    </FirstAccessPage>
  )
}

export default CreatePin
