import { useId, type ReactNode } from 'react'
import Card from '@/shared/components/Card.tsx'
import { cn } from '@/shared/lib/utils.ts'

function Panel({
  title,
  description,
  action,
  className,
  children,
}: {
  title: string
  description?: string
  action?: ReactNode
  className?: string
  children: ReactNode
}) {
  const titleId = useId()

  return (
    <Card
      as="section"
      aria-labelledby={titleId}
      className={cn('flex min-h-0 min-w-0 flex-col gap-4', className)}
    >
      <div className="flex min-h-12 shrink-0 flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id={titleId} className="text-xl leading-tight font-bold">
            {title}
          </h2>
          {description && <p className="mt-1.5 text-muted-foreground">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </Card>
  )
}

export default Panel
