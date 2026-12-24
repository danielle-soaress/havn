import type { HandBox } from '@/domain/alerts/alerts.ts'
import { cn } from '@/shared/lib/utils.ts'

const corners = [
  'top-0 left-0 border-t-2 border-l-2',
  'top-0 right-0 border-t-2 border-r-2',
  'bottom-0 left-0 border-b-2 border-l-2',
  'right-0 bottom-0 border-r-2 border-b-2',
]

const percent = (value: number) => `${value * 100}%`

function HandMark({ box }: { box: HandBox }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute"
      style={{ left: percent(box.x), top: percent(box.y), width: percent(box.width), height: percent(box.height) }}
    >
      {corners.map((corner) => (
        <span key={corner} className={cn('absolute size-2.5 border-foreground', corner)} />
      ))}
    </span>
  )
}

export default HandMark
