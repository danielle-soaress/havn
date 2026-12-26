import { useState, type FormEvent } from 'react'
import { signIn } from '@/domain/accounts/accounts-repository.ts'
import ActionButton from '@/shared/components/ActionButton.tsx'
import { TextField } from '@/shared/components/Field.tsx'
import { links } from '@/shared/lib/links.ts'

function SignInForm() {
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
        <h1 className="text-[2rem] leading-[1.15] font-bold">Entrar</h1>
        <p className="mt-2 text-muted-foreground">Acesse a central de monitoramento da sua empresa.</p>
      </div>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <TextField
          label="E-mail"
          type="email"
          name="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <TextField
          label="Senha"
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
          title="Em breve"
          className="self-end font-semibold text-brand-light disabled:opacity-60"
        >
          Esqueci minha senha
        </button>
        <ActionButton type="submit" disabled={sending}>
          {sending ? 'Entrando…' : 'Entrar'}
        </ActionButton>
      </form>
      <div className="flex flex-col gap-3">
        <p className="text-xs text-muted-foreground">Ainda não usa a Havn?</p>
        <div className="flex flex-col gap-2">
          <ActionButton href={links.demoSignUp} variant="soft" size="sm">
            Criar conta de demonstração
          </ActionButton>
          <ActionButton href={links.organizationSignUp} variant="soft" size="sm">
            Cadastrar minha empresa
          </ActionButton>
        </div>
      </div>
    </>
  )
}

export default SignInForm
