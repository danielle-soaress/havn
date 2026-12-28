import { ArrowUpRightIcon, type Icon } from '@phosphor-icons/react'
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/shared/lib/utils.ts'

const variants = {
  primary: 'bg-foreground text-brand-ground',
  brand: 'bg-primary text-primary-foreground',
  neutral: 'bg-muted-foreground/36 text-foreground',
  soft: 'bg-foreground/12 text-foreground',
  danger: 'bg-destructive text-brand-ground',
  ghost: 'text-muted-foreground',
}

const sizes = {
  md: 'h-13 gap-2 px-6 text-base',
  sm: 'h-10 gap-1.5 px-4 text-sm',
}

type ButtonProps = {
  children: ReactNode
  variant?: keyof typeof variants
  size?: keyof typeof sizes
  icon?: Icon
  arrow?: boolean
} & (
  | (AnchorHTMLAttributes<HTMLAnchorElement> & { href: string })
  | (ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined })
)

function Button({ children, variant = 'primary', size = 'md', icon: Glyph, arrow, className, ...props }: ButtonProps) {
  const classes = cn(
    'focus-ring inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full leading-none font-semibold whitespace-nowrap transition-opacity select-none hover:opacity-85 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50',
    variants[variant],
    sizes[size],
    className,
  )
  const content = (
    <>
      {Glyph && <Glyph aria-hidden className="size-icon shrink-0" />}
      {children}
      {arrow && <ArrowUpRightIcon aria-hidden className="size-icon shrink-0" />}
    </>
  )

  if (props.href !== undefined) {
    return (
      <a {...props} className={classes}>
        {content}
      </a>
    )
  }
  return (
    <button type="button" {...props} className={classes}>
      {content}
    </button>
  )
}

export default Button
