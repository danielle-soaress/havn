import { useId, type ReactNode } from 'react'
import Card from '@/shared/components/Card.tsx'
import { cn } from '@/shared/lib/utils.ts'

function Tray({
  title,
  text,
  role = 'group',
  children,
}: {
  title: string
  text?: string
  role?: 'group' | 'status'
  children?: ReactNode
}) {
  const titleId = useId()

  return (
    <Card
      role={role}
      aria-labelledby={role === 'group' ? titleId : undefined}
      flush
      className={cn('px-3 pt-5 text-center', children ? 'pb-3' : 'pb-5')}
    >
      <p id={titleId} className="text-lg leading-tight font-bold text-balance">
        {title}
      </p>
      {text && <p className="mt-1.5 text-sm text-balance text-muted-foreground">{text}</p>}
      {children && <div className="mt-4 grid auto-cols-fr grid-flow-col gap-2">{children}</div>}
    </Card>
  )
}

export default Tray
