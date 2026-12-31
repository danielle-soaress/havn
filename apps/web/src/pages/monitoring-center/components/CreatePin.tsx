import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { createPin, isEasyPin } from '@/domain/pin/pin-service.ts'
import { rules } from '@/domain/rules.ts'
import wordmark from '@/shared/brand/havn-wordmark.svg'
import Button from '@/shared/components/Button.tsx'
import { PinField } from '@/shared/components/Field.tsx'
import TextLink from '@/shared/components/TextLink.tsx'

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
    <div className="flex min-h-dvh flex-col px-6 py-5 font-app md:px-12">
      <header className="flex h-8 items-center justify-between gap-4">
        <img src={wordmark} alt="Havn" className="h-8 w-auto" />
        {notice}
        <TextLink onClick={onSignOut} className="text-sm">
          {t('common.signOut')}
        </TextLink>
      </header>
      <main className="m-auto w-full max-w-110 py-10">
        <h1 className="text-[2rem] leading-tight font-bold tracking-[-0.01em]">{t('monitoringCenter.createPin.title')}</h1>
        <p className="mt-2 text-base leading-normal text-pretty text-muted-foreground">
          {t('monitoringCenter.createPin.text')}
        </p>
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
      </main>
    </div>
  )
}

export default CreatePin
