import { ArrowUpRightIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils.ts'

type ActionButtonProps = {
  children: ReactNode
  variant?: 'solid' | 'soft'
  size?: 'default' | 'sm'
  arrow?: boolean
  className?: string
} & ({ href: string } | { href?: undefined; type: 'button' | 'submit'; disabled?: boolean; onClick?: () => void })

function ActionButton({ children, variant = 'solid', size = 'default', arrow, className, ...props }: ActionButtonProps) {
  const classes = cn(
    'inline-flex items-center justify-center gap-2 rounded-full leading-none font-semibold whitespace-nowrap transition-opacity outline-none hover:opacity-85 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50',
    variant === 'solid' ? 'bg-foreground text-brand-ground' : 'bg-foreground/12 text-foreground',
    size === 'default' ? 'h-13 px-6 text-base' : 'h-10 px-4 text-sm',
    className,
  )
  const content = (
    <>
      {children}
      {arrow && <ArrowUpRightIcon aria-hidden className="size-5" />}
    </>
  )

  if (props.href !== undefined) {
    return (
      <a href={props.href} className={classes}>
        {content}
      </a>
    )
  }
  return (
    <button {...props} className={classes}>
      {content}
    </button>
  )
}

export default ActionButton
