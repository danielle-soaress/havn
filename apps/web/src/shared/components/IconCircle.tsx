import type { Icon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils.ts'

const tones = {
  danger: 'bg-destructive text-brand-ground',
  success: 'bg-success text-brand-ground',
  pending: 'bg-pending text-brand-ground',
  paused: 'bg-muted-foreground text-brand-ground',
  brand: 'bg-brand-medium/32 text-brand-light',
  neutral: 'bg-muted text-foreground',
  bright: 'bg-foreground text-brand-ground',
  quiet: 'bg-foreground/10 text-muted-foreground',
  dashed: 'border-dashed border-muted-foreground text-muted-foreground',
}

const sizes = {
  sm: 'size-5 [&>svg]:size-3',
  mark: 'size-6 [&>svg]:size-3.5',
  md: 'size-10 [&>svg]:size-5',
  lg: 'size-11 text-xs [&>svg]:size-5.5',
  xl: 'size-14 [&>svg]:size-7',
  '2xl': 'size-22 [&>svg]:size-10',
}

export type IconCircleTone = keyof typeof tones
export type IconCircleSize = keyof typeof sizes

function IconCircle({
  icon: Glyph,
  tone,
  size = 'md',
  className,
  children,
}: {
  icon?: Icon
  tone: IconCircleTone
  size?: IconCircleSize
  className?: string
  children?: ReactNode
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid shrink-0 place-items-center rounded-full font-semibold whitespace-nowrap',
        tone === 'dashed' && (size === 'sm' ? 'border-[1.5px]' : 'border-2'),
        sizes[size],
        tones[tone],
        className,
      )}
    >
      {Glyph ? <Glyph /> : children}
    </span>
  )
}

export default IconCircle
