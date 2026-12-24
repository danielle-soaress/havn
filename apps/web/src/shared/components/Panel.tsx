import { useId, type ReactNode } from 'react'
import { cn } from '@/shared/lib/utils.ts'

function Panel({
  title,
  action,
  className,
  children,
}: {
  title: string
  action?: ReactNode
  className?: string
  children: ReactNode
}) {
  const titleId = useId()

  return (
    <section
      aria-labelledby={titleId}
      className={cn('flex min-h-0 min-w-0 flex-col gap-4 rounded-[1.75rem] bg-card p-5 md:p-7', className)}
    >
      <div className="flex min-h-12 shrink-0 flex-wrap items-center justify-between gap-3">
        <h2 id={titleId} className="text-xl leading-tight font-semibold">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  )
}

export default Panel
