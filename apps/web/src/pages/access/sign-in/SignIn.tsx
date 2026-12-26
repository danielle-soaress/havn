import { ACCESS_OPEN } from '@/domain/accounts/accounts-service.ts'
import wordmark from '@/shared/brand/havn-wordmark.svg'
import AccessComingSoon from '@/pages/access/components/AccessComingSoon.tsx'
import { links } from '@/shared/lib/links.ts'
import bus from './assets/bus.webp'
import SignInForm from './components/SignInForm.tsx'

function SignIn() {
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
        {ACCESS_OPEN ? (
          <SignInForm />
        ) : (
          <AccessComingSoon
            title="Entrar"
            text="O acesso à central de monitoramento ainda não está aberto. Estamos preparando tudo para as primeiras empresas."
          />
        )}
      </main>
    </div>
  )
}

export default SignIn
