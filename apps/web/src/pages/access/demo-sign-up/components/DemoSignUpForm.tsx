import { BellIcon, BuildingsIcon, TrashIcon, UsersIcon, VideoCameraIcon } from '@phosphor-icons/react'
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { MIN_PASSWORD_LENGTH } from '@/domain/accounts/accounts-service.ts'
import type { DemoSignUp } from '@/domain/accounts/accounts.ts'
import SignUpChoice from '@/pages/access/components/SignUpChoice.tsx'
import Button from '@/shared/components/Button.tsx'
import { TextField } from '@/shared/components/Field.tsx'
import IconCircle from '@/shared/components/IconCircle.tsx'
import Panel from '@/shared/components/Panel.tsx'
import { links } from '@/shared/lib/links.ts'

const limits = [
  { icon: VideoCameraIcon, name: 'points' },
  { icon: UsersIcon, name: 'operators' },
  { icon: BellIcon, name: 'alerts' },
  { icon: TrashIcon, name: 'expiry' },
] as const

function DemoSignUpForm({ onSubmit }: { onSubmit: (signUp: DemoSignUp) => void }) {
  const { t } = useTranslation()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  function submit(event: FormEvent) {
    event.preventDefault()
    onSubmit({ name, email, password })
  }

  return (
    <>
      <div>
        <h1 className="text-[2rem] leading-[1.15] font-bold">{t('access.demoSignUp.title')}</h1>
        <p className="mt-2 max-w-[72ch] text-pretty text-muted-foreground">{t('access.demoSignUp.text')}</p>
      </div>
      <Panel title={t('access.demoSignUp.limitsTitle')}>
        <dl className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
          {limits.map(({ icon, name }) => (
            <div key={name} className="flex items-center gap-3">
              <IconCircle icon={icon} tone="brand" />
              <div className="flex min-w-0 flex-col-reverse">
                <dt className="text-xs text-muted-foreground">{t(`access.demoSignUp.limits.${name}.label`)}</dt>
                <dd className="font-semibold">{t(`access.demoSignUp.limits.${name}.value`)}</dd>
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
            onChange={(e) => setPassword(e.target.value)}
          />
        </Panel>
        <div className="flex flex-wrap-reverse gap-3 *:grow *:basis-68">
          <SignUpChoice
            href={links.organizationSignUp}
            icon={BuildingsIcon}
            question={t('access.demoSignUp.forOrganization')}
          >
            {t('common.signUpOrganization')}
          </SignUpChoice>
          <Button type="submit">{t('common.signUpDemo')}</Button>
        </div>
      </form>
    </>
  )
}

export default DemoSignUpForm
