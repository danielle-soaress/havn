import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { isTimeApproximate, signalSnapshot } from '@/domain/alerts/alerts-service.ts'
import type { Alert, Snapshot } from '@/domain/alerts/alerts.ts'
import { rules } from '@/domain/rules.ts'
import Card from '@/shared/components/Card.tsx'
import { formatTimeWithSeconds } from '@/shared/lib/time.ts'
import { cn } from '@/shared/lib/utils.ts'
import { useScrollEdges } from '../hooks/useScrollEdges.ts'
import HandMark from './HandMark.tsx'
import ScrollArrow from './ScrollArrow.tsx'

const BURST_SIZE = rules.snapshots.beforeSignal + 1 + rules.snapshots.afterSignal

function SnapshotViewer({ alert, snapshots }: { alert: Alert; snapshots: Snapshot[] }) {
  const { t } = useTranslation()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [knownCount, setKnownCount] = useState(snapshots.length)
  const { ref, edges } = useScrollEdges<HTMLUListElement>(`${snapshots.length}`)

  if (snapshots.length !== knownCount) {
    setKnownCount(snapshots.length)
    const latest = snapshots.at(-1)
    if (latest?.requestId) setSelectedId(latest.id)
  }

  useEffect(() => {
    ref.current?.scrollTo({ left: knownCount > BURST_SIZE ? ref.current.scrollWidth : 0 })
  }, [ref, knownCount])

  const current = snapshots.find(({ id }) => id === selectedId) ?? signalSnapshot(snapshots, alert)

  if (!current) {
    return (
      <Card as="p" level="tile" flush className="grid aspect-4/3 place-items-center text-sm text-muted-foreground">
        {t('monitoringCenter.alert.noSnapshots')}
      </Card>
    )
  }

  const label = (snapshot: Snapshot) => {
    const time = formatTimeWithSeconds(snapshot.capturedAt)
    return isTimeApproximate(snapshot, alert) ? t('monitoringCenter.alert.approximateTime', { time }) : time
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Card level="tile" flush className="relative overflow-hidden">
        <img
          src={current.url}
          alt={
            current.requestId
              ? t('monitoringCenter.alert.requestedDescription', { time: label(current) })
              : t('monitoringCenter.alert.snapshotDescription', { time: label(current) })
          }
          className="block aspect-[auto_4/3] w-full"
        />
        {current.handBox && <HandMark box={current.handBox} />}
      </Card>
      <div className="relative">
        <ul
          ref={ref}
          aria-label={t('monitoringCenter.alert.snapshots')}
          className={cn(
            'no-scrollbar -m-1 grid auto-cols-[max(3.5rem,calc((100%-2rem)/5))] grid-flow-col gap-2 overflow-x-auto p-1 motion-safe:scroll-smooth sm:auto-cols-[calc((100%-3rem)/5)] sm:gap-3',
            edges.before && 'mask-l-from-[calc(100%-3rem)]',
            edges.after && 'mask-r-from-[calc(100%-3rem)]',
          )}
        >
          {snapshots.map((snapshot) => (
            <li key={snapshot.id}>
              <button
                type="button"
                aria-pressed={snapshot.id === current.id}
                onClick={() => setSelectedId(snapshot.id)}
                className="group flex w-full flex-col gap-2 text-center text-xs leading-none text-muted-foreground tabular-nums outline-none aria-pressed:text-brand-light"
              >
                <img
                  src={snapshot.url}
                  alt=""
                  className="block aspect-16/10 w-full rounded-control bg-muted object-cover outline-2 outline-offset-2 outline-transparent group-hover:outline-border group-focus-visible:outline-foreground group-aria-pressed:outline-brand group-aria-pressed:group-focus-visible:outline-foreground"
                />
                {label(snapshot)}
              </button>
            </li>
          ))}
        </ul>
        {edges.before && (
          <ScrollArrow
            list={ref}
            direction="back"
            size="sm"
            label={t('monitoringCenter.alert.previousSnapshots')}
            className="absolute top-[calc(50%-0.625rem)] left-1.5 -translate-y-1/2 pointer-coarse:hidden"
          />
        )}
        {edges.after && (
          <ScrollArrow
            list={ref}
            direction="forward"
            size="sm"
            label={t('monitoringCenter.alert.nextSnapshots')}
            className="absolute top-[calc(50%-0.625rem)] right-1.5 -translate-y-1/2 pointer-coarse:hidden"
          />
        )}
      </div>
    </div>
  )
}

export default SnapshotViewer
