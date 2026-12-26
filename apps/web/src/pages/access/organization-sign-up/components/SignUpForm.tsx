import { ClockIcon } from '@phosphor-icons/react'
import { useState, type FormEvent } from 'react'
import { MIN_PASSWORD_LENGTH, requestOrganization } from '@/domain/accounts/accounts-service.ts'
import { BRAZIL_TIME_ZONES, DEFAULT_TIME_ZONE } from '@/shared/config/time-zones.ts'
import ActionButton from '@/shared/components/ActionButton.tsx'
import { SelectField, TextField } from '@/shared/components/Field.tsx'
import SecurityCheck from '@/pages/access/components/SecurityCheck.tsx'
import { links } from '@/shared/lib/links.ts'

const legend = 'mb-3 text-[0.6875rem] font-semibold tracking-[0.06em] text-muted-foreground uppercase'

function SignUpForm({ onSent }: { onSent: (sent: { organizationName: string; email: string }) => void }) {
  const [organizationName, setOrganizationName] = useState('')
  const [timeZone, setTimeZone] = useState(DEFAULT_TIME_ZONE)
  const [adminName, setAdminName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [repeatedPassword, setRepeatedPassword] = useState('')
  const [mismatch, setMismatch] = useState(false)
  const [sending, setSending] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (password !== repeatedPassword) {
      setMismatch(true)
      return
    }
    setSending(true)
    await requestOrganization({ organizationName, timeZone, adminName, email, password })
    onSent({ organizationName, email })
  }

  return (
    <form onSubmit={submit} className="mx-auto flex w-full max-w-190 flex-col gap-6 pt-10">
      <div>
        <h1 className="text-[2rem] leading-[1.15] font-bold">Cadastrar minha empresa</h1>
        <p className="mt-1.5 text-muted-foreground">
          Quem faz o cadastro vira a primeira pessoa administradora da empresa.
        </p>
      </div>
      <fieldset>
        <legend className={legend}>Empresa</legend>
        <div className="grid gap-4 md:grid-cols-2">
          <TextField
            label="Nome da empresa"
            name="organization"
            autoComplete="organization"
            required
            value={organizationName}
            onChange={(e) => setOrganizationName(e.target.value)}
          />
          <SelectField
            label="Fuso horário"
            name="time-zone"
            value={timeZone}
            onChange={(e) => setTimeZone(e.target.value)}
          >
            {BRAZIL_TIME_ZONES.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </SelectField>
        </div>
      </fieldset>
      <fieldset>
        <legend className={legend}>Pessoa administradora</legend>
        <div className="grid gap-4 md:grid-cols-2">
          <TextField
            label="Nome"
            name="name"
            autoComplete="name"
            required
            value={adminName}
            onChange={(e) => setAdminName(e.target.value)}
          />
          <TextField
            label="E-mail de trabalho"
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
            autoComplete="new-password"
            placeholder="Crie uma senha"
            hint={`Pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`}
            minLength={MIN_PASSWORD_LENGTH}
            required
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              setMismatch(false)
            }}
          />
          <TextField
            label="Repita a senha"
            type="password"
            name="repeated-password"
            autoComplete="new-password"
            placeholder="Repita a senha"
            error={mismatch ? 'As senhas não são iguais.' : undefined}
            required
            value={repeatedPassword}
            onChange={(e) => {
              setRepeatedPassword(e.target.value)
              setMismatch(false)
            }}
          />
        </div>
      </fieldset>
      <SecurityCheck />
      <p className="flex gap-3 rounded-lg bg-brand/10 px-4 py-3.5 text-xs leading-[1.6]">
        <ClockIcon aria-hidden className="size-4.5 shrink-0 text-brand-light" />
        Depois de confirmar o e-mail, a empresa fica pendente até a equipe da Havn aprovar o cadastro. Só então a central e
        os pontos ficam disponíveis.
      </p>
      <div className="flex flex-col-reverse items-center justify-between gap-6 sm:flex-row">
        <a
          href={links.signIn}
          className="rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          Voltar
        </a>
        <ActionButton type="submit" disabled={sending} className="w-full sm:w-auto">
          {sending ? 'Enviando…' : 'Cadastrar minha empresa'}
        </ActionButton>
      </div>
    </form>
  )
}

export default SignUpForm
