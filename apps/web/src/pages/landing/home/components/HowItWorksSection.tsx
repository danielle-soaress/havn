import { BellIcon, HandIcon, LockKeyIcon, SirenIcon, VideoCameraIcon } from '@phosphor-icons/react'
import SectionTitle from '@/pages/landing/components/SectionTitle.tsx'

const steps = [
  { icon: HandIcon, title: 'O sinal.', text: 'Ela faz o gesto para a câmera.' },
  {
    icon: VideoCameraIcon,
    title: 'A câmera percebe.',
    text: 'Reconhece o sinal sozinha e só avisa depois de confirmar o gesto.',
  },
  { icon: BellIcon, title: 'A central é avisada.', text: 'O alerta chega com imagens e o local.' },
  { icon: SirenIcon, title: 'Alguém age.', text: 'A operadora chama a polícia ou uma ambulância.' },
]

function HowItWorksSection() {
  return (
    <section className="flex flex-col gap-8 py-16 lg:min-h-svh lg:justify-center lg:gap-12 lg:py-12">
      <SectionTitle>Como funciona</SectionTitle>
      <ol className="grid lg:grid-cols-4 lg:gap-6 lg:pt-4">
        {steps.map(({ icon: StepIcon, title, text }, index) => (
          <li key={title} className="flow-step relative flex flex-col gap-3">
            <span className="flow-badge mb-2 grid size-16 place-items-center rounded-full">
              <StepIcon aria-hidden className="size-7 text-brand-light" />
            </span>
            <h3 className="text-xl leading-snug font-bold">{title}</h3>
            <p className="text-sm text-muted-foreground">{text}</p>
            {index < steps.length - 1 && (
              <div aria-hidden className="relative mb-2 h-12 lg:static lg:mb-0 lg:h-0">
                <div className="flow-link">
                  <span className="flow-fill" />
                </div>
              </div>
            )}
          </li>
        ))}
      </ol>
      <p className="flex items-start gap-3 text-sm text-muted-foreground">
        <LockKeyIcon aria-hidden className="mt-px size-5 shrink-0 text-brand-light" />
        O vídeo nunca sai da câmera. Só as imagens do alerta são enviadas.
      </p>
    </section>
  )
}

export default HowItWorksSection
