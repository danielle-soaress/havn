import {
  BuildingsIcon,
  CheckCircleIcon,
  ClockIcon,
  LaptopIcon,
  LockKeyIcon,
  WarningCircleIcon,
  type Icon,
} from '@phosphor-icons/react'
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { signIn } from '@/domain/accounts/accounts-service.ts'
import type { SignInFailure } from '@/domain/accounts/accounts.ts'
import ResendConfirmation from '@/pages/access/components/ResendConfirmation.tsx'
import SignUpChoice from '@/pages/access/sign-in/components/SignUpChoice.tsx'
import type { ArrivalNotice } from '@/pages/access/sign-in/lib/arrivalNotice.ts'
import Button from '@/shared/components/Button.tsx'
import Card from '@/shared/components/Card.tsx'
import { TextField } from '@/shared/components/Field.tsx'
import Notice from '@/shared/components/Notice.tsx'
import TextLink from '@/shared/components/TextLink.tsx'
import { links } from '@/shared/lib/links.ts'

type SignInNotice = ArrivalNotice | SignInFailure

const calmNotices: Partial<Record<SignInNotice, Icon>> = {
  confirmed: CheckCircleIcon,
  'link-expired': ClockIcon,
  'sign-in-required': LockKeyIcon,
  'awaiting-approval': ClockIcon,
}

function SignInForm({ arrivalNotice }: { arrivalNotice: ArrivalNotice | null }) {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [sending, setSending] = useState(false)
  const [notice, setNotice] = useState<SignInNotice | null>(arrivalNotice)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setSending(true)
    setNotice(null)
    const result = await signIn({ email, password })
    if (result === 'signed-in') {
      window.location.assign(links.monitoringCenter)
      return
    }
    setNotice(result)
    setSending(false)
  }

  const noticeArea = (
    <div role="alert" className="min-h-25">
      {notice && (
        <Notice
          icon={calmNotices[notice] ?? WarningCircleIcon}
          tone={calmNotices[notice] ? 'brand' : 'danger'}
          action={notice === 'email-not-confirmed' && <ResendConfirmation email={email} />}
        >
          {t(`access.signIn.notices.${notice}`)}
        </Notice>
      )}
    </div>
  )

  return (
    <div className="mx-auto flex w-full max-w-120 flex-col gap-8">
      <div>
        <h1 className="text-[2rem] leading-[1.15] font-bold">{t('common.signIn')}</h1>
        <p className="mt-2 text-muted-foreground">{t('access.signIn.text')}</p>
      </div>
      {arrivalNotice && noticeArea}
      <form onSubmit={submit} className="flex flex-col gap-8">
        <Card className="flex flex-col gap-7">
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
          <TextLink
            disabled
            tone="brand"
            title={t('common.comingSoon')}
            className="-mt-3 self-end"
          >
            {t('access.signIn.forgotPassword')}
          </TextLink>
        </Card>
        <div className="flex flex-col gap-4">
          <Button type="submit" disabled={sending}>
            {sending ? t('access.signIn.sending') : t('common.signIn')}
          </Button>
          {!arrivalNotice && noticeArea}
        </div>
      </form>
      <div className="flex flex-col gap-3">
        <p className="text-xs text-muted-foreground">{t('access.signIn.noAccount')}</p>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(14.5rem,1fr))] gap-2">
          <SignUpChoice href={links.demoSignUp} icon={LaptopIcon}>
            {t('access.demoSignUp.title')}
          </SignUpChoice>
          <SignUpChoice href={links.organizationSignUp} icon={BuildingsIcon}>
            {t('common.signUpOrganization')}
          </SignUpChoice>
        </div>
      </div>
    </div>
  )
}

export default SignInForm
