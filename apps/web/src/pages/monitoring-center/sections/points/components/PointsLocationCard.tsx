import type { ReactNode } from 'react'
import Card from '@/shared/components/Card.tsx'
import { cn } from '@/shared/lib/utils.ts'

const WIDE_FROM = 4

function PointsLocationCard({ name, count, children }: { name: string; count: number; children: ReactNode }) {
  const wide = count >= WIDE_FROM

  return (
    <Card
      as="article"
      level="tile"
      className={cn('flex min-w-0 flex-col gap-1.5 py-3 md:min-h-38.5', wide && 'col-span-full')}
    >
      <h3 className="truncate text-base leading-9 font-bold">{name}</h3>
      {count > 0 && (
        <ul
          className={cn(
            '-mx-1 grid grid-cols-[repeat(auto-fill,minmax(6.25rem,1fr))] items-start gap-x-2 gap-y-3 wrap-anywhere md:flex md:flex-wrap',
            wide ? 'md:*:w-30' : 'md:*:w-22',
          )}
        >
          {children}
        </ul>
      )}
    </Card>
  )
}

export default PointsLocationCard
