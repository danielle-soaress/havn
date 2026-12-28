import type { Icon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils.ts'

const tones = {
  brand: 'bg-brand/14 text-brand-light',
  neutral: 'bg-foreground/6 text-muted-foreground',
  danger: 'bg-destructive/15 text-destructive',
}

function Notice({
  icon: Glyph,
  tone = 'neutral',
  action,
  className,
  role,
  children,
}: {
  icon: Icon
  tone?: keyof typeof tones
  action?: ReactNode
  className?: string
  role?: string
  children: ReactNode
}) {
  return (
    <div
      role={role}
      className={cn(
        'flex shrink-0 flex-wrap items-center gap-x-6 gap-y-2 rounded-tile px-5 py-3.5 text-sm leading-normal',
        tones[tone],
        className,
      )}
    >
      <p className="flex min-w-0 flex-1 basis-64 items-start gap-3">
        <Glyph aria-hidden className="size-icon shrink-0" />
        {children}
      </p>
      {action}
    </div>
  )
}

export default Notice
