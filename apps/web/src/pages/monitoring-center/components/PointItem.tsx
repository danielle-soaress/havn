import type { PointStatus } from '@/domain/alerts/alerts.ts'
import { cn } from '@/shared/lib/utils.ts'
import { statusLabels } from '../statusLabels.ts'
import StatusIcon from './StatusIcon.tsx'

function PointItem({ name, status, offlineFor }: { name: string; status: PointStatus; offlineFor?: string }) {
  return (
    <li className="flex min-w-0 flex-col items-center gap-2 text-center">
      <StatusIcon status={status} size="lg" offlineFor={offlineFor} />
      <span
        className={cn(
          'line-clamp-2 max-w-full text-sm leading-4.5 font-semibold text-balance',
          status === 'offline' && 'text-muted-foreground',
        )}
      >
        {name}
        <span className="sr-only">
          , {statusLabels[status]}
          {offlineFor && ` há ${offlineFor}`}
        </span>
      </span>
    </li>
  )
}

export default PointItem
