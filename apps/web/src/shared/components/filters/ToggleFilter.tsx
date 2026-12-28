import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils.ts'
import { pill } from './pill.ts'

function ToggleFilter({
  label,
  icon,
  count,
  active,
  onChange,
}: {
  label: string
  icon?: ReactNode
  count: number
  active: boolean
  onChange: (active: boolean) => void
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={() => onChange(!active)}
      className={cn(
        'focus-ring inline-flex shrink-0 cursor-pointer gap-2.5 px-5 leading-none',
        pill,
        active && 'bg-brand-deep hover:bg-brand-deep',
      )}
    >
      {icon}
      {label}
      <span className={active ? 'text-brand-light' : 'text-muted-foreground'}>{count}</span>
    </button>
  )
}

export default ToggleFilter
