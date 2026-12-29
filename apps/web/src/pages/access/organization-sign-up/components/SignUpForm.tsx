import { LaptopIcon, WarningCircleIcon } from '@phosphor-icons/react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { MAX_NAME_LENGTH, MIN_PASSWORD_LENGTH } from '@/domain/accounts/accounts-service.ts'
import type { OrganizationSignUp, SignUpFailure } from '@/domain/accounts/accounts.ts'
import SignUpChoice from '@/pages/access/components/SignUpChoice.tsx'
import Notice from '@/shared/components/Notice.tsx'
import Panel from '@/shared/components/Panel.tsx'
import { BRAZIL_TIME_ZONES, DEFAULT_TIME_ZONE } from '@/shared/config/time-zones.ts'
import Button from '@/shared/components/Button.tsx'
import { SelectField, TextField } from '@/shared/components/Field.tsx'
import { links } from '@/shared/lib/links.ts'

const sideBySideWhenFits =
  'grid grid-cols-[repeat(auto-fit,minmax(min(100%,max(15.25rem,40%)),1fr))] gap-x-6 gap-y-7'

function SignUpForm({
  failure,
  onSubmit,
}: {
  failure: SignUpFailure | null
  onSubmit: (signUp: OrganizationSignUp) => void
}) {
  const { t } = useTranslation()
  const [organizationName, setOrganizationName] = useState('')
  const [timeZone, setTimeZone] = useState<string>(DEFAULT_TIME_ZONE)
  const [adminName, setAdminName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [repeatedPassword, setRepeatedPassword] = useState('')
  const [mismatch, setMismatch] = useState(false)
  const failureNotice = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (failure) failureNotice.current?.scrollIntoView({ block: 'center' })
  }, [failure])

  function submit(event: FormEvent) {
    event.preventDefault()
    if (password !== repeatedPassword) {
      setMismatch(true)
      return
    }
    onSubmit({ organizationName, timeZone, adminName, email, password })
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-8">
      <h1 className="text-[2rem] leading-[1.15] font-bold">{t('common.signUpOrganization')}</h1>
      <Panel
        title={t('access.organizationSignUp.organization')}
        description={t('access.organizationSignUp.organizationText')}
        className="gap-7"
      >
        <div className={sideBySideWhenFits}>
          <TextField
            label={t('access.organizationSignUp.organizationName')}
            name="organization"
            autoComplete="organization"
            maxLength={MAX_NAME_LENGTH}
            required
            value={organizationName}
            onChange={(e) => setOrganizationName(e.target.value)}
          />
          <SelectField
            label={t('access.organizationSignUp.timeZone')}
            name="time-zone"
            value={timeZone}
            onChange={(e) => setTimeZone(e.target.value)}
          >
            {BRAZIL_TIME_ZONES.map((id) => (
              <option key={id} value={id}>
                {t(`common.timeZones.${id}`)}
              </option>
            ))}
          </SelectField>
        </div>
      </Panel>
      <Panel
        title={t('access.organizationSignUp.admin')}
        description={t('access.organizationSignUp.adminText')}
        className="gap-7"
      >
        <div className={sideBySideWhenFits}>
          <TextField
            label={t('access.fields.name')}
            name="name"
            autoComplete="name"
            maxLength={MAX_NAME_LENGTH}
            required
            value={adminName}
            onChange={(e) => setAdminName(e.target.value)}
          />
          <TextField
            label={t('access.organizationSignUp.workEmail')}
            type="email"
            name="email"
            autoComplete="email"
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
            label={t('access.organizationSignUp.repeatPassword')}
            type="password"
            name="repeated-password"
            autoComplete="new-password"
            placeholder={t('access.organizationSignUp.repeatPassword')}
            error={mismatch ? t('access.organizationSignUp.passwordMismatch') : undefined}
            required
            value={repeatedPassword}
            onChange={(e) => {
              setRepeatedPassword(e.target.value)
              setMismatch(false)
            }}
          />
        </div>
      </Panel>
      <div className="flex flex-wrap-reverse gap-3 *:grow *:basis-68">
        <SignUpChoice href={links.demoSignUp} icon={LaptopIcon} question={t('access.organizationSignUp.onlyTesting')}>
          {t('access.demoSignUp.title')}
        </SignUpChoice>
        <Button type="submit">{t('common.signUpOrganization')}</Button>
      </div>
      {failure && (
        <div ref={failureNotice} role="alert">
          <Notice icon={WarningCircleIcon} tone="danger">
            {t(`access.organizationSignUp.failures.${failure}`)}
          </Notice>
        </div>
      )}
    </form>
  )
}

export default SignUpForm
