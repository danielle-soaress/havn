import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { signIn } from '@/domain/accounts/accounts-service.ts'
import ActionButton from '@/shared/components/ActionButton.tsx'
import { TextField } from '@/shared/components/Field.tsx'
import { links } from '@/shared/lib/links.ts'

function SignInForm() {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [sending, setSending] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setSending(true)
    await signIn({ email, password })
    window.location.assign(links.monitoringCenter)
  }

  return (
    <>
      <div>
        <h1 className="text-[2rem] leading-[1.15] font-bold">{t('common.signIn')}</h1>
        <p className="mt-2 text-muted-foreground">{t('access.signIn.text')}</p>
      </div>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <TextField
          label={t('access.fields.email')}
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
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button
          type="button"
          disabled
          title={t('common.comingSoon')}
          className="self-end font-semibold text-brand-light disabled:opacity-60"
        >
          {t('access.signIn.forgotPassword')}
        </button>
        <ActionButton type="submit" disabled={sending}>
          {sending ? t('access.signIn.sending') : t('common.signIn')}
        </ActionButton>
      </form>
      <div className="flex flex-col gap-3">
        <p className="text-xs text-muted-foreground">{t('access.signIn.noAccount')}</p>
        <div className="flex flex-col gap-2">
          <ActionButton href={links.demoSignUp} variant="soft" size="sm">
            {t('common.signUpDemo')}
          </ActionButton>
          <ActionButton href={links.organizationSignUp} variant="soft" size="sm">
            {t('common.signUpOrganization')}
          </ActionButton>
        </div>
      </div>
    </>
  )
}

export default SignInForm
