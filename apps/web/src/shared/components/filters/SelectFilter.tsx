import { Select } from '@base-ui/react/select'
import { CaretDownIcon, type Icon } from '@phosphor-icons/react'
import { cn } from '@/shared/lib/utils.ts'
import { pill } from './pill.ts'

export type SelectFilterOption = {
  value: string
  label: string
  detail?: string
  depth?: number
}

function SelectFilter({
  label,
  icon: TriggerIcon,
  options,
  value,
  align = 'end',
  onChange,
}: {
  label: string
  icon: Icon
  options: SelectFilterOption[]
  value: string
  align?: 'start' | 'end'
  onChange: (value: string) => void
}) {
  return (
    <Select.Root items={options} value={value} onValueChange={(next) => next !== null && onChange(next)}>
      <Select.Trigger
        aria-label={label}
        className={cn(
          'focus-ring group inline-flex max-w-full cursor-pointer gap-3 pr-4.5 pl-5 leading-none data-popup-open:ring-2 data-popup-open:ring-ring',
          pill,
        )}
      >
        <TriggerIcon aria-hidden className="size-icon shrink-0" />
        <Select.Value className="truncate leading-normal" />
        <CaretDownIcon
          aria-hidden
          className="size-icon-sm shrink-0 opacity-70 transition-transform group-data-popup-open:rotate-180 motion-reduce:transition-none"
        />
      </Select.Trigger>

      <Select.Portal>
        <Select.Positioner align={align} sideOffset={10} alignItemWithTrigger={false} className="z-50 outline-none">
          <Select.Popup className="max-h-(--available-height) w-81 max-w-(--available-width) overflow-y-auto rounded-tile bg-muted p-2.5 font-app text-foreground shadow-menu outline-none">
            <Select.List className="flex flex-col gap-0.5">
              {options.map((option) => (
                <Select.Item
                  key={option.value}
                  value={option.value}
                  style={{ paddingLeft: `${1 + (option.depth ?? 0) * 1.25}rem` }}
                  className="flex min-h-12 cursor-pointer items-center justify-between gap-4 rounded-control pr-4 text-base outline-none data-highlighted:bg-foreground/6 aria-selected:bg-brand/20 aria-selected:data-highlighted:bg-brand/25"
                >
                  <Select.ItemText className="min-w-0 truncate">{option.label}</Select.ItemText>
                  {option.detail && <span className="shrink-0 text-sm text-muted-foreground">{option.detail}</span>}
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  )
}

export default SelectFilter
