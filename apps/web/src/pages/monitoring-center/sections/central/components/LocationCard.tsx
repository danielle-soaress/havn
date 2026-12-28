import type { ReactNode } from 'react'
import Card from '@/shared/components/Card.tsx'

function LocationCard({ name, unitName, children }: { name: string; unitName?: string; children: ReactNode }) {
  return (
    <Card as="article" level="tile" className="flex shrink-0 flex-col gap-3">
      <header className="flex min-w-0 flex-wrap items-baseline gap-x-2.5">
        <h3 className="text-base leading-5 font-bold">{name}</h3>
        {unitName && <span className="text-sm leading-5 text-muted-foreground">{unitName}</span>}
      </header>
      <ul className="grid grid-cols-2 items-start gap-x-3 gap-y-4 sm:grid-cols-[repeat(auto-fill,7.5rem)] sm:gap-x-5">{children}</ul>
    </Card>
  )
}

export default LocationCard
