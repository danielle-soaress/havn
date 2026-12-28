import { BellIcon, TrashIcon, UsersIcon, VideoCameraIcon } from '@phosphor-icons/react'
import { useState, type FormEvent } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { MIN_PASSWORD_LENGTH, SIGN_UP_OPEN, createDemoAccount } from '@/domain/accounts/accounts-service.ts'
import AccessComingSoon from '@/pages/access/components/AccessComingSoon.tsx'
import AccessPage from '@/pages/access/components/AccessPage.tsx'
import Button from '@/shared/components/Button.tsx'
import Card from '@/shared/components/Card.tsx'
import { TextField } from '@/shared/components/Field.tsx'
import SecurityCheck from '@/pages/access/components/SecurityCheck.tsx'

const limits = [
  { icon: VideoCameraIcon, name: 'points' },
  { icon: UsersIcon, name: 'operators' },
  { icon: BellIcon, name: 'alerts' },
  { icon: TrashIcon, name: 'expiry' },
] as const

function DemoSignUp() {
  const { t } = useTranslation()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')

  async function submit(event: FormEvent) {
    event.preventDefault()
    setStatus('sending')
    await createDemoAccount({ name, email, password })
    setStatus('sent')
  }

  if (!SIGN_UP_OPEN) {
    return (
      <AccessPage showSignIn={false}>
        <div className="mx-auto w-full max-w-140 pt-12 md:pt-30">
          <AccessComingSoon
            title={t('access.demoSignUp.title')}
            text={t('access.demoSignUp.comingSoon')}
          />
        </div>
      </AccessPage>
    )
  }

  return (
    <AccessPage>
      <div className="mx-auto grid w-full max-w-260 gap-12 pt-10 lg:grid-cols-[1fr_27.5rem] lg:gap-20 lg:pt-18">
        <section>
          <h1 className="text-[2rem] leading-[1.15] font-bold">{t('access.demoSignUp.title')}</h1>
          <p className="mt-2 max-w-[44ch] text-muted-foreground">
            {t('access.demoSignUp.text')}
          </p>
          <h2 className="sr-only">{t('access.demoSignUp.limitsTitle')}</h2>
          <dl className="mt-8">
            {limits.map(({ icon: LimitIcon, name }) => (
              <div key={name} className="flex items-center gap-4 py-3.5">
                <LimitIcon aria-hidden className="size-icon shrink-0 text-muted-foreground" />
                <dt className="flex-1">{t(`access.demoSignUp.limits.${name}.label`)}</dt>
                <dd className="text-brand-light">{t(`access.demoSignUp.limits.${name}.value`)}</dd>
              </div>
            ))}
          </dl>
        </section>
        <Card className="self-start">
          {status === 'sent' ? (
            <div role="status" className="flex flex-col gap-2">
              <h2 className="text-lg font-bold">{t('access.demoSignUp.sentTitle')}</h2>
              <p className="text-muted-foreground">
                <Trans
                  i18nKey="access.demoSignUp.sentText"
                  values={{ email }}
                  components={{ email: <strong className="font-semibold break-words text-foreground" /> }}
                  tOptions={{ interpolation: { escapeValue: true } }}
                  shouldUnescape
                />
              </p>
            </div>
          ) : (
            <form onSubmit={submit} className="flex flex-col gap-4">
              <h2 className="text-lg font-bold">{t('access.demoSignUp.formTitle')}</h2>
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
              <SecurityCheck />
              <Button type="submit" disabled={status === 'sending'}>
                {status === 'sending' ? t('access.demoSignUp.sending') : t('common.signUpDemo')}
              </Button>
              <p className="text-xs text-muted-foreground">{t('access.demoSignUp.confirmationNotice')}</p>
            </form>
          )}
        </Card>
      </div>
    </AccessPage>
  )
}

export default DemoSignUp
