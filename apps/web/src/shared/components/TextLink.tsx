import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react'
import { cn } from '@/shared/lib/utils.ts'

const tones = {
  inherit: 'hover:text-foreground',
  muted: 'text-muted-foreground hover:text-foreground',
  strong: 'font-semibold text-foreground hover:text-brand-light',
  brand: 'font-semibold text-brand-light hover:text-foreground',
}

type TextLinkProps = { tone?: keyof typeof tones; underline?: boolean } & (
  | (AnchorHTMLAttributes<HTMLAnchorElement> & { href: string })
  | (ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined })
)

function TextLink({ tone = 'muted', underline, className, ...props }: TextLinkProps) {
  const classes = cn(
    'focus-ring cursor-pointer rounded-focus transition-colors disabled:pointer-events-none disabled:opacity-60',
    tones[tone],
    underline && 'underline underline-offset-3',
    className,
  )

  if (props.href !== undefined) return <a {...props} className={classes} />
  return <button type="button" {...props} className={classes} />
}

export default TextLink
