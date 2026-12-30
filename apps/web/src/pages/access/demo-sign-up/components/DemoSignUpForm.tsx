import { BellIcon, BuildingsIcon, UsersIcon, VideoCameraIcon, WarningCircleIcon, WarningIcon } from '@phosphor-icons/react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { MAX_NAME_LENGTH, MIN_PASSWORD_LENGTH } from '@/domain/accounts/accounts-service.ts'
import type { DemoSignUp, SignUpFailure } from '@/domain/accounts/accounts.ts'
import { loadDemoLimits } from '@/domain/demo/demo-service.ts'
import type { DemoLimits } from '@/domain/demo/demo.ts'
import Button from '@/shared/components/Button.tsx'
import { TextField } from '@/shared/components/Field.tsx'
import IconCircle from '@/shared/components/IconCircle.tsx'
import Notice from '@/shared/components/Notice.tsx'
import Panel from '@/shared/components/Panel.tsx'
import { cn } from '@/shared/lib/utils.ts'

const limitItems = [
  { icon: VideoCameraIcon, name: 'points' },
  { icon: BuildingsIcon, name: 'units' },
  { icon: UsersIcon, name: 'operators' },
  { icon: BellIcon, name: 'alerts' },
] as const

function DemoSignUpForm({
  failure,
  onSubmit,
}: {
  failure: SignUpFailure | null
  onSubmit: (signUp: DemoSignUp) => void
}) {
  const { t } = useTranslation()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [repeatedPassword, setRepeatedPassword] = useState('')
  const [mismatch, setMismatch] = useState(false)
  const [limits, setLimits] = useState<DemoLimits | null>(null)
  const failureNotice = useRef<HTMLDivElement>(null)

  useEffect(() => {
    void loadDemoLimits().then(setLimits)
  }, [])

  useEffect(() => {
    if (failure) failureNotice.current?.scrollIntoView({ block: 'center' })
  }, [failure])

  function submit(event: FormEvent) {
    event.preventDefault()
    if (password !== repeatedPassword) {
      setMismatch(true)
      return
    }
    onSubmit({ name, email, password })
  }

  return (
    <>
      <div>
        <h1 className="text-[2rem] leading-[1.15] font-bold">{t('access.demoSignUp.title')}</h1>
        <p className="mt-2 max-w-[72ch] text-pretty text-muted-foreground">{t('access.demoSignUp.text')}</p>
      </div>
      <Panel
        title={t('access.demoSignUp.limitsTitle')}
        className="gap-6"
        action={
          <Notice
            icon={WarningIcon}
            tone="warning"
            className={cn('shrink px-4 py-3 font-semibold sm:min-w-62', failure && 'invisible')}
          >
            {limits ? t('access.demoSignUp.expiry', { days: limits.days }) : t('access.demoSignUp.expiryWithoutLimits')}
          </Notice>
        }
      >
        <dl className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
          {limitItems.map(({ icon, name }) => (
            <div key={name} className="flex items-center gap-3">
              <IconCircle icon={icon} tone="brand" />
              <div className="flex min-w-0 flex-col-reverse">
                <dt className="text-xs text-muted-foreground">{t(`access.demoSignUp.limits.${name}.label`)}</dt>
                <dd className="font-semibold">{limits ? t(`access.demoSignUp.limits.${name}.value`, { ...limits }) : '—'}</dd>
              </div>
            </div>
          ))}
        </dl>
      </Panel>
      <form onSubmit={submit} className="flex flex-col gap-8">
        <Panel title={t('access.demoSignUp.formTitle')} className="gap-7">
          <TextField
            label={t('access.fields.name')}
            name="name"
            autoComplete="name"
            placeholder={t('access.demoSignUp.namePlaceholder')}
            maxLength={MAX_NAME_LENGTH}
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <TextField
            label={t('access.fields.email')}
            type="email"
            name="email"
            autoComplete="email"
            placeholder={t('access.demoSignUp.emailPlaceholder')}
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <TextField
            label={t('access.fields.password')}
            type="password"
            name="password"
            autoComplete="new-password"
            placeholder={t('access.fields.passwordPlaceholder')}
            hint={t('access.fields.passwordHint', { min: MIN_PASSWORD_LENGTH })}
            minLength={MIN_PASSWORD_LENGTH}
            required
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              setMismatch(false)
            }}
          />
          <TextField
            label={t('access.fields.repeatPassword')}
            type="password"
            name="repeated-password"
            autoComplete="new-password"
            placeholder={t('access.fields.repeatPassword')}
            error={mismatch ? t('access.fields.passwordMismatch') : undefined}
            required
            value={repeatedPassword}
            onChange={(e) => {
              setRepeatedPassword(e.target.value)
              setMismatch(false)
            }}
          />
        </Panel>
        <Button type="submit">{t('common.signUpDemo')}</Button>
        {failure && (
          <div ref={failureNotice} role="alert">
            <Notice icon={WarningCircleIcon} tone="danger">
              {t(`access.signUpFailures.${failure}`)}
            </Notice>
          </div>
        )}
      </form>
    </>
  )
}

export default DemoSignUpForm
