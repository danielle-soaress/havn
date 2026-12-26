import { CaretLeftIcon, CaretRightIcon, type Icon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import type { Alert } from '@/domain/alerts/alerts.ts'
import { Button } from '@/shared/components/ui/button.tsx'
import { formatTime } from '@/shared/lib/time.ts'
import { cn } from '@/shared/lib/utils.ts'
import { useScrollEdges } from '../hooks/useScrollEdges.ts'
import { alertHash } from '../navigation.ts'
import StatusIcon from './StatusIcon.tsx'

const SCROLL_STEP = 0.75

export interface CaseCamera {
  alert: Alert
  pointName: string
}

function CaseCameras({
  cameras,
  currentId,
  onSplit,
}: {
  cameras: CaseCamera[]
  currentId: string
  onSplit: () => void
}) {
  const { t } = useTranslation()
  const { ref, edges } = useScrollEdges<HTMLUListElement>(cameras.map(({ alert }) => alert.id).join())

  const arrow = (label: string, Glyph: Icon, direction: 1 | -1) => (
    <button
      type="button"
      aria-label={label}
      onClick={() => ref.current?.scrollBy({ left: direction * SCROLL_STEP * ref.current.clientWidth })}
      className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-muted outline-none hover:bg-[color-mix(in_oklch,var(--muted),var(--foreground)_6%)] focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Glyph aria-hidden className="size-5" />
    </button>
  )

  return (
    <div className="flex min-w-0 items-center gap-3">
      {edges.before && arrow(t('monitoringCenter.alert.previousCameras'), CaretLeftIcon, -1)}
      <ul
        ref={ref}
        aria-label={t('monitoringCenter.alert.caseCameras')}
        className={cn(
          'no-scrollbar relative flex min-w-0 gap-2 overflow-x-auto motion-safe:scroll-smooth',
          edges.before && 'mask-l-from-[calc(100%-4.5rem)]',
          edges.after && 'mask-r-from-[calc(100%-4.5rem)]',
        )}
      >
        {cameras.map(({ alert, pointName }) => (
          <li key={alert.id} className="shrink-0">
            <a
              href={alertHash(alert.id)}
              aria-current={alert.id === currentId}
              className="flex min-w-58 items-center gap-3 rounded-[0.875rem] py-2.5 pr-4 pl-2.5 outline-none hover:bg-foreground/6 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-[current=true]:bg-foreground/12"
            >
              <StatusIcon status={alert.status} />
              <span className="flex min-w-0 flex-1 flex-col gap-1.5 text-sm leading-none font-semibold">
                <span className="truncate leading-4.5 font-bold">{pointName}</span>
                <span className="flex justify-between gap-3">
                  <span className="text-success">{t('monitoringCenter.alerts.acknowledged')}</span>
                  <time dateTime={alert.createdAt.toISOString()} className="tabular-nums">
                    {formatTime(alert.createdAt)}
                  </time>
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      {edges.after && arrow(t('monitoringCenter.alert.nextCameras'), CaretRightIcon, 1)}
      <Button variant="ghost" onClick={onSplit} className="ml-auto h-10 rounded-full px-4 text-muted-foreground">
        {t('monitoringCenter.alert.splitCase')}
      </Button>
    </div>
  )
}

export default CaseCameras
