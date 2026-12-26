export interface EventListItem {
  id: string
  at: Date
  time: string
  text: string
}

function EventList({ items }: { items: EventListItem[] }) {
  return (
    <ol className="flex flex-col">
      {items.map(({ id, at, time, text }) => (
        <li key={id} className="group/event relative grid grid-cols-[4rem_0.75rem_minmax(0,1fr)] gap-x-2.5 pb-3.5 last:pb-0">
          <span
            aria-hidden
            className="absolute top-3.5 -bottom-1 left-[4.9375rem] w-0.5 bg-foreground/16 group-last/event:hidden"
          />
          <time dateTime={at.toISOString()} className="text-xs leading-5 text-muted-foreground tabular-nums">
            {time}
          </time>
          <span
            aria-hidden
            className="relative mt-1.5 size-2.25 justify-self-center rounded-full border-2 border-muted-foreground bg-background"
          />
          <span className="text-sm leading-5 font-semibold">{text}</span>
        </li>
      ))}
    </ol>
  )
}

export default EventList
