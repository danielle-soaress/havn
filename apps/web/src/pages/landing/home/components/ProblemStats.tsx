import { useTranslation } from 'react-i18next'
import SiteContainer from '@/pages/landing/components/SiteContainer.tsx'
import TextLink from '@/shared/components/TextLink.tsx'
import { cn } from '@/shared/lib/utils.ts'
import { useTakingTurns } from '@/pages/landing/hooks/useTakingTurns.ts'
import { reducedMotion } from '@/pages/landing/lib/reducedMotion.ts'
import ButterflyField from './ButterflyField.tsx'
import CountUp from './CountUp.tsx'

const STAT_MS = 5000

const stats = [
  {
    name: 'transport',
    value: 97,
    decimals: 0,
    href: 'https://agenciabrasil.ebc.com.br/direitos-humanos/noticia/2019-06/pesquisa-mostra-que-97-das-mulheres-sofreram-assedio-em-transporte',
  },
  {
    name: 'bus',
    value: 15.3,
    decimals: 1,
    href: 'https://forumseguranca.org.br/wp-content/uploads/2025/03/relatorio-visivel-e-invisivel-5ed-2025.pdf',
  },
  {
    name: 'street',
    value: 41,
    decimals: 0,
    href: 'https://dossies.agenciapatriciagalvao.org.br/dados-e-fontes/pesquisa/visivel-e-invisivel-a-vitimizacao-de-mulheres-no-brasil-5a-edicao-datafolha-fbsp-2025/',
  },
] as const

function ProblemStats() {
  const { t } = useTranslation()
  const { ref, onScreen, current, holdAt, letGo } = useTakingTurns<HTMLDivElement>(stats.length, STAT_MS)

  return (
    <div className="bg-muted py-12 lg:flex lg:min-h-svh lg:items-center">
      <SiteContainer className="grid gap-12 lg:grid-cols-[1fr_40rem] lg:items-center lg:gap-16 xl:gap-24">
        <div ref={ref} className="mx-auto w-full max-w-160 lg:order-last">
          <ButterflyField lit={onScreen || reducedMotion ? Math.floor(stats[current].value) : 0} />
          <p className="mt-6 text-center text-sm font-semibold text-muted-foreground lg:mt-8">
            {t('landing.home.stats.butterflies')}
          </p>
        </div>
        <ul className="-mx-4 flex flex-col gap-2 md:-mx-6" onPointerLeave={letGo}>
          {stats.map(({ name, value, decimals, href }, index) => (
            <li
              key={name}
              onPointerEnter={() => holdAt(index)}
              className={cn(
                'flex flex-col rounded-card p-4 transition-colors duration-600 md:px-6 md:py-5',
                index === current ? 'bg-brand text-brand-ground' : 'text-muted-foreground',
              )}
            >
              <p className="text-6xl leading-none font-bold tracking-[-0.04em] lg:text-[5rem]">
                <CountUp value={value} decimals={decimals} />
              </p>
              <p className="mt-3 max-w-100 text-lg leading-snug font-semibold">{t(`landing.home.stats.${name}.text`)}</p>
              <p className="mt-2 max-w-100 text-xs leading-snug text-balance">
                <TextLink href={href} tone="inherit" underline className="hover:text-current hover:opacity-80">
                  {t(`landing.home.stats.${name}.source`)}
                </TextLink>
              </p>
            </li>
          ))}
        </ul>
      </SiteContainer>
    </div>
  )
}

export default ProblemStats
