import { useState, type FormEvent } from 'react'
import { signIn } from '@/domain/accounts/accounts-repository.ts'
import wordmark from '@/shared/brand/havn-wordmark.svg'
import ActionButton from '@/shared/components/ActionButton.tsx'
import { TextField } from '@/shared/components/Field.tsx'
import { links } from '@/shared/lib/links.ts'
import bus from './assets/bus.webp'

function SignIn() {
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
    <div className="grid flex-1 font-app text-sm leading-[1.6] lg:grid-cols-[1fr_35rem] xl:grid-cols-[1fr_max(37.5rem,38%)]">
      <section className="relative isolate flex flex-col justify-between gap-16 overflow-hidden bg-brand-ground p-6 md:px-14 md:py-12">
        <div aria-hidden className="absolute inset-0 -z-10 bg-brand-medium">
          <img
            src={bus}
            alt=""
            className="size-full object-cover object-[50%_45%] mix-blend-multiply brightness-200 contrast-105 grayscale"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--brand-ground)_55%,transparent),color-mix(in_srgb,var(--brand-ground)_10%,transparent)_35%,color-mix(in_srgb,var(--brand-ground)_88%,transparent)_80%)]" />
        </div>
        <a
          href={links.home}
          className="self-start rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <img src={wordmark} alt="Havn" className="h-10 w-auto lg:h-14" />
        </a>
        <p className="max-w-[22ch] text-2xl leading-[1.15] font-bold tracking-[-0.015em] lg:text-[2.5rem]">
          Um sistema que detecta o Signal for Help em espaços públicos para combater a violência contra a mulher.
        </p>
      </section>

      <main className="flex flex-col justify-center gap-8 px-6 py-12 md:px-18 md:py-14">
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
      </main>
    </div>
  )
}

export default SignIn
