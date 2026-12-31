import { useState, type FormEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { createPassword } from '@/domain/accounts/accounts-service.ts'
import { rules } from '@/domain/rules.ts'
import Button from '@/shared/components/Button.tsx'
import { TextField } from '@/shared/components/Field.tsx'
import FirstAccessPage from './FirstAccessPage.tsx'

function CreatePassword({
  notice,
  onCreated,
  onSignOut,
}: {
  notice: ReactNode
  onCreated: () => void
  onSignOut: () => void
}) {
  const { t } = useTranslation()
  const [password, setPassword] = useState('')
  const [repeated, setRepeated] = useState('')
  const [passwordError, setPasswordError] = useState<string>()
  const [repeatedError, setRepeatedError] = useState<string>()
  const [creating, setCreating] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (password !== repeated) return setRepeatedError(t('access.fields.passwordMismatch'))
    setCreating(true)
    const result = await createPassword(password)
    if (result === 'created') return onCreated()
    const showError = result === 'unavailable' ? setRepeatedError : setPasswordError
    showError(t(`monitoringCenter.createPassword.failures.${result}`))
    setCreating(false)
  }

  return (
    <FirstAccessPage
      title={t('monitoringCenter.createPassword.title')}
      text={t('monitoringCenter.createPassword.text')}
      notice={notice}
      onSignOut={onSignOut}
    >
      <form onSubmit={submit} className="mt-8 flex flex-col">
        <div className="min-h-28">
          <TextField
            label={t('monitoringCenter.createPassword.password')}
            type="password"
            autoComplete="new-password"
            hint={t('access.fields.passwordHint', { min: rules.signUp.minPasswordLength })}
            error={passwordError}
            minLength={rules.signUp.minPasswordLength}
            autoFocus
            required
            value={password}
            onChange={(event) => {
              setPassword(event.target.value)
              setPasswordError(undefined)
              setRepeatedError(undefined)
            }}
          />
        </div>
        <div className="min-h-28">
          <TextField
            label={t('access.fields.repeatPassword')}
            type="password"
            autoComplete="new-password"
            error={repeatedError}
            required
            value={repeated}
            onChange={(event) => {
              setRepeated(event.target.value)
              setRepeatedError(undefined)
            }}
          />
        </div>
        <Button type="submit" disabled={creating}>
          {t(creating ? 'monitoringCenter.createPassword.submitting' : 'monitoringCenter.createPassword.submit')}
        </Button>
      </form>
    </FirstAccessPage>
  )
}

export default CreatePassword
