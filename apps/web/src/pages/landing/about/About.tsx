import { PlayIcon } from '@phosphor-icons/react'
import ComingSoon from '@/pages/landing/components/ComingSoon.tsx'
import PageHero from '@/pages/landing/components/PageHero.tsx'
import SectionTitle from '@/pages/landing/components/SectionTitle.tsx'
import SiteContainer from '@/pages/landing/components/SiteContainer.tsx'
import SitePage from '@/pages/landing/components/SitePage.tsx'
import street from './assets/street.webp'

function About() {
  return (
    <SitePage
      current="about"
      hero={<PageHero title="Sobre a Havn" photo={street} photoClassName="object-[50%_80%]" />}
    >
      <SiteContainer className="flex flex-col gap-16 py-16 md:gap-24 md:py-24">
        <p className="max-w-190 text-base text-muted-foreground md:text-lg">
          O Signal for Help é um gesto silencioso de uma mão só, criado para pedir ajuda sem dizer nada: a mão aberta com
          o polegar dobrado sobre a palma e, depois, os dedos se fechando sobre o polegar. Ele só funciona se alguém vê. A
          Havn garante que alguém veja. Precisamos tornar as ruas um lugar mais seguro e devolver a liberdade que é
          direito de todos.
        </p>
        <section className="flex flex-col gap-8">
          <SectionTitle>Pitch</SectionTitle>
          <figure className="flex flex-col gap-3">
            <div className="grid aspect-video place-items-center rounded-lg bg-card">
              <span className="grid size-18 place-items-center rounded-full bg-muted">
                <PlayIcon aria-hidden weight="fill" className="ml-1 size-7" />
              </span>
            </div>
            <figcaption className="text-sm text-muted-foreground">Vídeo em breve</figcaption>
          </figure>
        </section>
        <div className="grid gap-6 md:grid-cols-3">
          <ComingSoon className="h-50" />
          <ComingSoon className="h-50" />
          <ComingSoon className="h-50" />
        </div>
      </SiteContainer>
    </SitePage>
  )
}

export default About
