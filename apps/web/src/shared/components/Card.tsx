import type { HTMLAttributes } from 'react'
import { cn } from '@/shared/lib/utils.ts'

const levels = {
  card: { surface: 'rounded-card bg-card', padding: 'p-5 md:p-7' },
  tile: { surface: 'rounded-tile bg-muted', padding: 'px-5 py-4' },
}

function Card({
  as: Tag = 'div',
  level = 'card',
  flush,
  className,
  ...props
}: HTMLAttributes<HTMLElement> & {
  as?: 'div' | 'section' | 'article' | 'aside' | 'ul' | 'ol' | 'dl' | 'p'
  level?: keyof typeof levels
  flush?: boolean
}) {
  const { surface, padding } = levels[level]
  return <Tag {...props} className={cn(surface, !flush && padding, className)} />
}

export default Card
