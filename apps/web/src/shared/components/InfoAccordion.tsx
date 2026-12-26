import { Accordion } from '@base-ui/react/accordion'
import { CaretDownIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'

export interface InfoAccordionItem {
  value: string
  label: string
  content: ReactNode
}

function InfoAccordion({
  items,
  open,
  onOpenChange,
}: {
  items: InfoAccordionItem[]
  open: string | null
  onOpenChange: (value: string | null) => void
}) {
  return (
    <Accordion.Root
      value={open ? [open] : []}
      onValueChange={(value: string[]) => onOpenChange(value[0] ?? null)}
      className="divide-y divide-border rounded-[1.25rem] bg-muted px-4 py-1"
    >
      {items.map((item) => (
        <Accordion.Item key={item.value} value={item.value}>
          <Accordion.Header>
            <Accordion.Trigger className="group -mx-2 flex h-12 w-[calc(100%+1rem)] items-center justify-between rounded-xl px-2 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {item.label}
              <CaretDownIcon
                aria-hidden
                className="size-4 text-muted-foreground transition-transform group-aria-expanded:rotate-180 motion-reduce:transition-none"
              />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Panel className="h-(--accordion-panel-height) overflow-hidden text-sm transition-[height] duration-200 data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none">
            <div className="pt-1 pb-4">{item.content}</div>
          </Accordion.Panel>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  )
}

export default InfoAccordion
