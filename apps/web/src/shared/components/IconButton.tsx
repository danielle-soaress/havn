import type { Icon } from '@phosphor-icons/react'
import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react'
import { cn } from '@/shared/lib/utils.ts'

const variants = {
  filled: 'bg-muted hover:bg-muted-hover',
  ghost: 'text-muted-foreground hover:bg-foreground/12 hover:text-foreground',
}

const sizes = { sm: 'size-8', md: 'size-11', lg: 'size-12' }

type IconButtonProps = {
  icon: Icon
  label: string
  variant?: keyof typeof variants
  size?: keyof typeof sizes
} & (
  | (AnchorHTMLAttributes<HTMLAnchorElement> & { href: string })
  | (ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined })
)

function IconButton({ icon: Glyph, label, variant = 'filled', size = 'md', className, ...props }: IconButtonProps) {
  const classes = cn(
    'focus-ring grid shrink-0 cursor-pointer place-items-center rounded-full transition-colors',
    variants[variant],
    sizes[size],
    className,
  )
  const glyph = <Glyph aria-hidden className="size-icon" />

  if (props.href !== undefined) {
    return (
      <a {...props} aria-label={label} className={classes}>
        {glyph}
      </a>
    )
  }
  return (
    <button type="button" {...props} aria-label={label} className={classes}>
      {glyph}
    </button>
  )
}

export default IconButton
