import type { ReactNode } from 'react'
import SectionTitle from '@/pages/landing/components/SectionTitle.tsx'

function WayToUse({
  id,
  title,
  text,
  picture,
  action,
}: {
  id: string
  title: string
  text: string
  picture: ReactNode
  action: ReactNode
}) {
  return (
    <section
      id={id}
      className="grid min-w-0 scroll-mt-8 justify-items-start gap-6 lg:row-span-4 lg:grid-rows-subgrid"
    >
      <SectionTitle>{title}</SectionTitle>
      <p className="text-base text-pretty text-muted-foreground md:text-lg">{text}</p>
      <div aria-hidden className="h-76 w-full overflow-hidden rounded-card select-none md:h-100">
        {picture}
      </div>
      {action}
    </section>
  )
}

export default WayToUse
