import type { Icon } from '@phosphor-icons/react'
import { cn } from '@/shared/lib/utils.ts'
import IconCircle from './IconCircle.tsx'

function OptionCard({
  name,
  icon,
  title,
  text,
  checked,
  onSelect,
}: {
  name: string
  icon?: Icon
  title: string
  text?: string
  checked: boolean
  onSelect: () => void
}) {
  return (
    <label
      className={cn(
        'group flex cursor-pointer gap-3 rounded-control bg-muted hover:bg-muted-hover has-checked:bg-brand-deep has-focus-visible:ring-2 has-focus-visible:ring-ring',
        icon ? 'items-center p-3' : 'items-start p-4',
      )}
    >
      <input type="radio" name={name} checked={checked} onChange={onSelect} className="peer sr-only" />
      {icon ? (
        <IconCircle icon={icon} tone="brand" />
      ) : (
        <span
          aria-hidden
          className="mt-0.5 size-4.5 shrink-0 rounded-full border-[1.5px] border-muted-foreground peer-checked:border-5 peer-checked:border-foreground"
        />
      )}
      <span className="min-w-0">
        <span className="block text-sm leading-normal font-semibold">{title}</span>
        {text && (
          <span className="mt-0.5 block text-xs leading-[1.4] text-muted-foreground group-has-checked:text-brand-light">
            {text}
          </span>
        )}
      </span>
    </label>
  )
}

export default OptionCard
