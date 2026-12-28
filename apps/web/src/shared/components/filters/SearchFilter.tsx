import { MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react'
import { useRef } from 'react'
import IconButton from '@/shared/components/IconButton.tsx'
import { cn } from '@/shared/lib/utils.ts'
import { pill } from './pill.ts'

function SearchFilter({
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
        'flex gap-3 pr-2.5 pl-5 focus-within:ring-2 focus-within:ring-ring',
        pill,
        className,
      )}
    >
      <MagnifyingGlassIcon aria-hidden className="size-icon shrink-0" />
      <input
        ref={inputRef}
        type="text"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-full min-w-0 flex-1 bg-transparent font-medium outline-none placeholder:text-muted-foreground"
      />
      {value && (
        <IconButton icon={XIcon} label={clearLabel} variant="ghost" size="sm" onClick={clear} />
      )}
    </div>
  )
}

export default SearchFilter
