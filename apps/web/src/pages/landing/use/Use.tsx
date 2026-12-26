import ActionButton from '@/shared/components/ActionButton.tsx'
import ComingSoon from '@/pages/landing/components/ComingSoon.tsx'
import PageHero from '@/pages/landing/components/PageHero.tsx'
import SectionTitle from '@/pages/landing/components/SectionTitle.tsx'
import SiteContainer from '@/pages/landing/components/SiteContainer.tsx'
import SitePage from '@/pages/landing/components/SitePage.tsx'
import { links } from '@/shared/lib/links.ts'
import subway from './assets/subway.webp'

function Use() {
  return (
    <SitePage current="use" hero={<PageHero title="Use a Havn" photo={subway} />}>
      <SiteContainer className="grid gap-16 py-16 md:py-24 lg:grid-cols-2">
        <section id="organizations" className="flex scroll-mt-8 flex-col items-start gap-6">
          <SectionTitle>Para empresas</SectionTitle>
          <p className="text-base text-muted-foreground md:text-lg">
            Operadoras de transporte, metrôs e estabelecimentos instalam pontos da Havn: câmeras ligadas a um aparelho
            que reconhece o sinal, como um notebook, um desktop ou um minicomputador. A empresa cadastra seus pontos e operadores, e a
            central de monitoramento recebe os alertas em tempo real.
          </p>
          <ComingSoon className="h-60">como uma empresa começa a usar</ComingSoon>
          <ActionButton href={links.organizationSignUp} arrow>
            Cadastrar minha empresa
          </ActionButton>
        </section>
        <section id="developers" className="flex scroll-mt-8 flex-col items-start gap-6">
          <SectionTitle>Para desenvolvedores</SectionTitle>
          <p className="text-base text-muted-foreground md:text-lg">
            O detector do Signal for Help é uma biblioteca open source em TypeScript. Ele recebe os pontos da mão
            encontrados pelo MediaPipe e avisa quando o sinal é confirmado, para você incorporar a outros sistemas.
          </p>
          <div className="flex h-60 w-full flex-col gap-4 rounded-lg bg-brand-ground p-6">
            <div aria-hidden className="flex gap-2">
              <span className="size-2.5 rounded-full bg-muted" />
              <span className="size-2.5 rounded-full bg-muted" />
              <span className="size-2.5 rounded-full bg-muted" />
            </div>
            <ComingSoon className="flex-1">instalação e exemplo da biblioteca</ComingSoon>
          </div>
          <ActionButton href={links.detector} variant="soft">
            Ver no GitHub
          </ActionButton>
        </section>
      </SiteContainer>
    </SitePage>
  )
}

export default Use
