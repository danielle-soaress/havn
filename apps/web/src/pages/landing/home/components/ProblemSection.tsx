import SectionTitle from '@/pages/landing/components/SectionTitle.tsx'
import SiteContainer from '@/pages/landing/components/SiteContainer.tsx'
import FounderQuote from './FounderQuote.tsx'
import ProblemStats from './ProblemStats.tsx'

function ProblemSection() {
  return (
    <section className="mt-8 md:mt-16 lg:flex lg:min-h-svh lg:flex-col">
      <ProblemStats />
      <div className="py-16 lg:flex lg:flex-1 lg:items-center lg:py-12">
        <SiteContainer className="grid gap-6 lg:grid-cols-[22.5rem_1fr] lg:gap-24">
          <SectionTitle>Não devemos nos calar diante disso.</SectionTitle>
          <div className="flex max-w-[64ch] flex-col gap-6 lg:gap-8">
            <p className="text-base text-muted-foreground lg:text-lg">
              Andar por aí, curtir a vida e ser feliz é um direito. Para muitas mulheres, essa liberdade vira repressão.
            </p>
            <FounderQuote />
          </div>
        </SiteContainer>
      </div>
    </section>
  )
}

export default ProblemSection
