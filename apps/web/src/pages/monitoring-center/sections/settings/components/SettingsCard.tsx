import { useId, type ReactNode } from 'react'
import { cn } from '@/shared/lib/utils.ts'

function SettingsCard({
  title,
  titleBeside,
  children,
}: {
  title: string
  titleBeside?: boolean
  children: ReactNode
}) {
  const titleId = useId()
  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        'grid shrink-0 gap-5 rounded-[1.75rem] bg-card p-5 md:p-7',
        titleBeside && 'xl:grid-cols-[13.75rem_minmax(0,1fr)] xl:gap-8',
      )}
    >
      <h2 id={titleId} className="text-lg leading-[1.3] font-bold">
        {title}
      </h2>
      {children}
    </section>
  )
}

export default SettingsCard
