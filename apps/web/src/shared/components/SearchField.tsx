import { MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react'
import { useRef } from 'react'
import { cn } from '@/shared/lib/utils.ts'

function SearchField({
  label,
  clearLabel,
  value,
  onChange,
  className,
}: {
  label: string
  clearLabel: string
  value: string
  onChange: (value: string) => void
  className?: string
}) {
  const inputRef = useRef<HTMLInputElement>(null)

  const clear = () => {
    onChange('')
    inputRef.current?.focus()
  }

  return (
    <div
      role="search"
      className={cn(
        'flex h-12 items-center gap-3 rounded-full bg-muted pr-2.5 pl-5 focus-within:ring-2 focus-within:ring-ring hover:bg-[color-mix(in_oklch,var(--muted),var(--foreground)_6%)]',
        className,
      )}
    >
      <MagnifyingGlassIcon aria-hidden className="size-5 shrink-0" />
      <input
        ref={inputRef}
        type="text"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-full min-w-0 flex-1 bg-transparent text-base font-medium outline-none placeholder:text-muted-foreground"
      />
      {value && (
        <button
          type="button"
          aria-label={clearLabel}
          onClick={clear}
          className="grid size-8 shrink-0 place-items-center rounded-full outline-none hover:bg-foreground/12 focus-visible:ring-2 focus-visible:ring-ring"
        >
          <XIcon aria-hidden className="size-4.5" />
        </button>
      )}
    </div>
  )
}

export default SearchField
