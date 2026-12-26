import { useId, type ReactNode } from 'react'

export type SegmentedOption<Value extends string> = {
  value: Value
  label: string
  icon?: ReactNode
}

function SegmentedControl<Value extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: SegmentedOption<Value>[]
  value: Value
  onChange: (value: Value) => void
}) {
  const name = useId()

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex max-w-full no-scrollbar gap-0.5 overflow-x-auto rounded-full bg-background p-1"
    >
      {options.map((option) => (
        <label
          key={option.value}
          className="relative flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full px-3.5 text-sm font-semibold whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground has-checked:bg-muted has-checked:text-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-inset"
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
            className="sr-only"
          />
          {option.icon}
          {option.label}
        </label>
      ))}
    </div>
  )
}

export default SegmentedControl
