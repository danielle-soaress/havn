import { ClockIcon } from '@phosphor-icons/react'
import { Trans, useTranslation } from 'react-i18next'
import { rules } from '@/domain/rules.ts'
import EmailNotReceived from '@/pages/access/components/EmailNotReceived.tsx'
import Card from '@/shared/components/Card.tsx'
import IconCircle from '@/shared/components/IconCircle.tsx'
import { cn } from '@/shared/lib/utils.ts'

const steps = ['confirm', 'approval', 'start'] as const

function SignUpSent({ organizationName, email }: { organizationName: string; email: string }) {
  const { t } = useTranslation()

  return (
    <>
      <div role="status">
        <IconCircle icon={ClockIcon} tone="brand" size="xl" className="mb-4" />
        <h1 className="text-[2rem] leading-[1.15] font-bold">{t('access.organizationSignUp.sent.title')}</h1>
        <p className="mt-2 max-w-[72ch] text-pretty text-muted-foreground">
          <Trans
            i18nKey="access.organizationSignUp.sent.text"
            values={{ organizationName, email }}
            components={{ email: <strong className="font-semibold break-words text-foreground" /> }}
            tOptions={{ interpolation: { escapeValue: true } }}
            shouldUnescape
          />
        </p>
      </div>
      <Card as="ol" flush className="py-1">
        {steps.map((step, index) => {
          const now = index === 0
          return (
            <li key={step} className="grid grid-cols-[1.75rem_1fr_auto] items-start gap-3 p-4">
              <span
                aria-hidden
                className={cn(
                  'grid size-6 place-items-center rounded-full text-[0.6875rem]',
                  now ? 'bg-brand/20 text-brand-light' : 'bg-muted text-muted-foreground',
                )}
              >
                {index + 1}
              </span>
              <div>
                <p className="font-semibold">{t(`access.organizationSignUp.sent.steps.${step}.title`)}</p>
                <p className="mt-0.5 text-xs leading-[1.6] text-muted-foreground">
                  {t(`access.organizationSignUp.sent.steps.${step}.text`, { count: rules.signUp.linkValidHours })}
                </p>
              </div>
              <span className={cn('pt-0.5 text-[0.6875rem]', now ? 'text-brand-light' : 'text-muted-foreground')}>
                {now ? t('access.organizationSignUp.sent.now') : t('access.organizationSignUp.sent.later')}
              </span>
            </li>
          )
        })}
      </Card>
      <EmailNotReceived email={email} />
    </>
  )
}

export default SignUpSent
