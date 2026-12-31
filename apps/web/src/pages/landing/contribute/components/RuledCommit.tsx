import { useTranslation } from 'react-i18next'
import { useTakingTurns } from '@/pages/landing/hooks/useTakingTurns.ts'
import { reducedMotion } from '@/pages/landing/lib/reducedMotion.ts'
import { cn } from '@/shared/lib/utils.ts'

const PART_MS = 2600

const parts = [
  { name: 'type', piece: 'feat' },
  { name: 'scope', piece: '(web)' },
  { name: 'description', piece: ': add a metrics page' },
] as const

function RuledCommit() {
  const { t } = useTranslation()
  const { ref, current, holdAt, letGo } = useTakingTurns<HTMLDivElement>(parts.length, PART_MS)

  return (
    <div
      ref={ref}
      onPointerLeave={letGo}
      className="flex flex-col justify-center gap-8 bg-brand px-6 py-12 text-brand-ground select-none md:gap-10 md:px-12"
    >
      <p className="text-[2.5rem] leading-[1.12] font-bold tracking-[-0.03em] wrap-break-word md:text-6xl md:leading-[1.1]">
        {parts.map(({ name, piece }, index) => (
          <span
            key={name}
            onPointerEnter={() => holdAt(index)}
            className={cn('transition-opacity duration-400', index !== current && !reducedMotion && 'opacity-35')}
          >
            {piece}
          </span>
        ))}
      </p>
      <ul className="grid text-lg leading-snug font-semibold text-balance md:text-xl">
        {parts.map(({ name }, index) => (
          <li
            key={name}
            className={cn(
              'transition-opacity duration-400',
              !reducedMotion && 'col-start-1 row-start-1',
              index !== current && !reducedMotion && 'opacity-0',
            )}
          >
            {t(`landing.contribute.rules.commit.${name}`)}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default RuledCommit
