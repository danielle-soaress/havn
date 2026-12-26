import { ClockIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { resendConfirmation } from '@/domain/accounts/accounts-repository.ts'
import ActionButton from '@/shared/components/ActionButton.tsx'
import { links } from '@/shared/lib/links.ts'
import { cn } from '@/shared/lib/utils.ts'

const steps = [
  { title: 'Confirmar o e-mail', text: 'Abra o link que enviamos para ativar a conta.' },
  {
    title: 'Aguardar a aprovação',
    text: 'A equipe da Havn confere o cadastro e avisa por e-mail quando a empresa for aprovada.',
  },
  {
    title: 'Entrar e criar os pontos',
    text: 'Com a empresa aprovada, você entra na central e cadastra locais, pontos e operadores.',
  },
]

const resendLabels = {
  idle: 'Reenviar e-mail de confirmação',
  sending: 'Reenviando…',
  sent: 'E-mail reenviado',
}

function SignUpSent({ organizationName, email }: { organizationName: string; email: string }) {
  const [resend, setResend] = useState<keyof typeof resendLabels>('idle')

  async function resendEmail() {
    setResend('sending')
    await resendConfirmation(email)
    setResend('sent')
  }

  return (
    <div className="mx-auto flex w-full max-w-140 flex-col gap-8 pt-12 md:pt-30">
      <div role="status">
        <span className="mb-4 grid size-14 place-items-center rounded-full bg-brand/15">
          <ClockIcon aria-hidden className="size-6.5 text-brand-light" />
        </span>
        <h1 className="text-[2rem] leading-[1.15] font-bold">Cadastro enviado</h1>
        <p className="mt-2 text-muted-foreground">
          A empresa {organizationName} está pendente. Enviamos um link de confirmação para{' '}
          <strong className="font-semibold break-words text-foreground">{email}</strong>.
        </p>
      </div>
      <ol className="rounded-lg bg-card py-1">
        {steps.map(({ title, text }, index) => {
          const now = index === 0
          return (
            <li key={title} className="grid grid-cols-[1.75rem_1fr_auto] items-start gap-3 p-4">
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
                <p className="font-semibold">{title}</p>
                <p className="mt-0.5 text-xs leading-[1.6] text-muted-foreground">{text}</p>
              </div>
              <span className={cn('pt-0.5 text-[0.6875rem]', now ? 'text-brand-light' : 'text-muted-foreground')}>
                {now ? 'agora' : 'depois'}
              </span>
            </li>
          )
        })}
      </ol>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-4">
        <ActionButton type="button" variant="soft" size="sm" disabled={resend !== 'idle'} onClick={resendEmail}>
          {resendLabels[resend]}
        </ActionButton>
        <a
          href={links.signIn}
          className="rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          Voltar para Entrar
        </a>
      </div>
    </div>
  )
}

export default SignUpSent
