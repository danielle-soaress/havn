import ActionButton from '@/shared/components/ActionButton.tsx'
import SectionTitle from '@/pages/landing/components/SectionTitle.tsx'
import SiteContainer from '@/pages/landing/components/SiteContainer.tsx'
import { links } from '@/shared/lib/links.ts'
import FloatingButterflies from './FloatingButterflies.tsx'

function SolutionSection() {
  return (
    <section className="relative isolate py-20 lg:flex lg:min-h-svh lg:flex-col lg:justify-center lg:py-12">
      <FloatingButterflies />
      <SiteContainer className="flex max-w-206 flex-col items-center gap-6 text-center">
        <SectionTitle>A Havn surgiu para resolver esse problema.</SectionTitle>
        <p className="text-base text-muted-foreground lg:text-lg">
          O Signal for Help é um gesto silencioso de uma mão só para pedir ajuda. A Havn faz as câmeras reconhecerem esse
          gesto e avisarem uma central de monitoramento em segundos, sem celular, sem falar e sem chamar atenção.
        </p>
        <p className="text-xl leading-snug font-semibold text-brand-light lg:text-2xl">
          Incorpore a Havn aos seus serviços e promova a segurança das mulheres em espaços públicos.
        </p>
        <ActionButton href={links.useOrganizations} variant="soft">
          Conheça a Havn para empresas
        </ActionButton>
      </SiteContainer>
    </section>
  )
}

export default SolutionSection
