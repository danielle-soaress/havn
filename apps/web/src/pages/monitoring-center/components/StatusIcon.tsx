import { BellIcon, HeadsetIcon, VideoCameraIcon, type Icon } from '@phosphor-icons/react'
import type { PointStatus } from '@/domain/alerts/alerts.ts'
import { cn } from '@/shared/lib/utils.ts'

const looks: Record<PointStatus, { icon: Icon | null; className: string }> = {
  new: { icon: BellIcon, className: 'bg-destructive text-brand-ground' },
  acknowledged: { icon: HeadsetIcon, className: 'bg-success text-brand-ground' },
  online: { icon: VideoCameraIcon, className: 'bg-brand-medium/32 text-brand-light' },
  offline: { icon: null, className: 'border-dashed border-muted-foreground text-muted-foreground' },
}

const sizes = {
  sm: 'size-5 [&>svg]:size-3',
  md: 'size-10 [&>svg]:size-5',
  lg: 'size-11 text-xs [&>svg]:size-5.5',
}

function StatusIcon({
  status,
  size = 'md',
  offlineFor,
}: {
  status: PointStatus
  size?: keyof typeof sizes
  offlineFor?: string
}) {
  const { icon: StatusGlyph, className } = looks[status]

  return (
    <span
      aria-hidden
      className={cn(
        'grid shrink-0 place-items-center rounded-full font-semibold whitespace-nowrap',
        status === 'offline' && (size === 'sm' ? 'border-[1.5px]' : 'border-2'),
        sizes[size],
        className,
      )}
    >
      {StatusGlyph ? <StatusGlyph /> : offlineFor}
    </span>
  )
}

export default StatusIcon
