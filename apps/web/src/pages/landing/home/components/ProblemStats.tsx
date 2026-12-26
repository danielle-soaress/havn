import SiteContainer from '@/pages/landing/components/SiteContainer.tsx'
import CountUp from './CountUp.tsx'

const stats = [
  {
    value: 97,
    text: 'das brasileiras já sofreram assédio em meios de transporte.',
    source: 'Instituto Patrícia Galvão e Instituto Locomotiva, 2019',
    href: 'https://agenciabrasil.ebc.com.br/direitos-humanos/noticia/2019-06/pesquisa-mostra-que-97-das-mulheres-sofreram-assedio-em-transporte',
  },
  {
    value: 15.3,
    decimals: 1,
    text: 'foram assediadas fisicamente em ônibus ou metrô nos últimos 12 meses, quase o dobro de 2019.',
    source: 'Fórum Brasileiro de Segurança Pública e Datafolha, Visível e Invisível, 2025',
    href: 'https://forumseguranca.org.br/wp-content/uploads/2025/03/relatorio-visivel-e-invisivel-5ed-2025.pdf',
  },
  {
    value: 41,
    text: 'dos casos de assédio acontecem na rua.',
    source: 'Fórum Brasileiro de Segurança Pública e Datafolha, 2025',
    href: 'https://dossies.agenciapatriciagalvao.org.br/dados-e-fontes/pesquisa/visivel-e-invisivel-a-vitimizacao-de-mulheres-no-brasil-5a-edicao-datafolha-fbsp-2025/',
  },
]

function ProblemStats() {
  return (
    <div className="bg-muted py-12 lg:flex lg:flex-1 lg:items-center">
      <SiteContainer>
        <ul className="grid gap-8 lg:grid-cols-3">
          {stats.map(({ value, decimals, text, source, href }) => (
            <li key={value} className="flex flex-col gap-3">
              <p className="self-start bg-linear-to-b from-brand-light to-brand bg-clip-text text-[3.5rem] leading-none font-bold tracking-[-0.03em] text-transparent lg:text-7xl">
                <CountUp value={value} decimals={decimals} />
              </p>
              <p className="text-lg leading-snug">{text}</p>
              <p className="mt-auto pt-2 text-xs leading-snug text-muted-foreground">
                <a
                  href={href}
                  className="rounded-sm underline underline-offset-3 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {source}
                </a>
              </p>
            </li>
          ))}
        </ul>
      </SiteContainer>
    </div>
  )
}

export default ProblemStats
