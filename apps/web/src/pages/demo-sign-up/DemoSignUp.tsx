import { BellIcon, TrashIcon, UsersIcon, VideoCameraIcon } from '@phosphor-icons/react'
import { useState, type FormEvent } from 'react'
import { ACCESS_OPEN, MIN_PASSWORD_LENGTH } from '@/domain/accounts/accounts.ts'
import { createDemoAccount } from '@/domain/accounts/accounts-repository.ts'
import AccessComingSoon from '@/shared/components/AccessComingSoon.tsx'
import AccessPage from '@/shared/components/AccessPage.tsx'
import ActionButton from '@/shared/components/ActionButton.tsx'
import { TextField } from '@/shared/components/Field.tsx'
import SecurityCheck from '@/shared/components/SecurityCheck.tsx'

const limits = [
  { icon: VideoCameraIcon, label: 'Pontos', value: 'a definir' },
  { icon: UsersIcon, label: 'Operadores', value: 'a definir' },
  { icon: BellIcon, label: 'Alertas', value: 'a definir' },
  { icon: TrashIcon, label: 'A conta e tudo nela são apagados', value: 'após alguns dias' },
]

function DemoSignUp() {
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

  if (!ACCESS_OPEN) {
    return (
      <AccessPage showSignIn={false}>
        <div className="mx-auto w-full max-w-140 pt-12 md:pt-30">
          <AccessComingSoon
            title="Conta de demonstração"
            text="A conta de demonstração ainda não está aberta. Com ela, você vai testar a central e um ponto com a câmera do seu computador."
          />
        </div>
      </AccessPage>
    )
  }

  return (
    <AccessPage>
      <div className="mx-auto grid w-full max-w-260 gap-12 pt-10 lg:grid-cols-[1fr_27.5rem] lg:gap-20 lg:pt-18">
        <section>
          <h1 className="text-[2rem] leading-[1.15] font-bold">Conta de demonstração</h1>
          <p className="mt-2 max-w-[44ch] text-muted-foreground">
            Uma empresa só sua, para testar a central e um ponto com a câmera do seu computador. Nada daqui chega a uma
            central real.
          </p>
          <h2 className="sr-only">Limites da conta de demonstração</h2>
          <dl className="mt-8">
            {limits.map(({ icon: LimitIcon, label, value }) => (
              <div key={label} className="flex items-center gap-4 py-3.5">
                <LimitIcon aria-hidden className="size-5 shrink-0 text-muted-foreground" />
                <dt className="flex-1">{label}</dt>
                <dd className="text-brand-light">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
        <div className="self-start rounded-lg bg-card p-5 sm:p-7">
          {status === 'sent' ? (
            <div role="status" className="flex flex-col gap-2">
              <h2 className="text-lg font-bold">Confirme seu e-mail</h2>
              <p className="text-muted-foreground">
                Enviamos um link de confirmação para{' '}
                <strong className="font-semibold break-words text-foreground">{email}</strong>.
              </p>
            </div>
          ) : (
            <form onSubmit={submit} className="flex flex-col gap-4">
              <h2 className="text-lg font-bold">Criar a conta</h2>
              <TextField
                label="Nome"
                name="name"
                autoComplete="name"
                placeholder="Seu nome"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <TextField
                label="E-mail"
                type="email"
                name="email"
                autoComplete="email"
                placeholder="voce@exemplo.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <TextField
                label="Senha"
                type="password"
                name="password"
                autoComplete="new-password"
                placeholder="Crie uma senha"
                hint={`Pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`}
                minLength={MIN_PASSWORD_LENGTH}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <SecurityCheck className="h-13" />
              <ActionButton type="submit" disabled={status === 'sending'}>
                {status === 'sending' ? 'Criando…' : 'Criar conta de demonstração'}
              </ActionButton>
              <p className="text-xs text-muted-foreground">Enviamos um link de confirmação para o e-mail informado.</p>
            </form>
          )}
        </div>
      </div>
    </AccessPage>
  )
}

export default DemoSignUp
