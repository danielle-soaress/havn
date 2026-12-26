import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { secondsFromSignal, signalSnapshot } from '@/domain/alerts/alerts-service.ts'
import type { OpenAlert, Snapshot } from '@/domain/alerts/alerts.ts'
import { formatOffset } from '@/shared/lib/time.ts'
import HandMark from './HandMark.tsx'

function SnapshotViewer({ alert, snapshots }: { alert: OpenAlert; snapshots: Snapshot[] }) {
  const { t } = useTranslation()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const current = snapshots.find(({ id }) => id === selectedId) ?? signalSnapshot(snapshots, alert)

  if (!current) {
    return (
      <p className="grid aspect-4/3 place-items-center rounded-[1.25rem] bg-muted text-sm text-muted-foreground">
        {t('monitoringCenter.alert.noSnapshots')}
      </p>
    )
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="relative overflow-hidden rounded-[1.25rem] bg-muted">
        <img
          src={current.url}
          alt={t('monitoringCenter.alert.snapshotDescription', { offset: formatOffset(secondsFromSignal(current, alert)) })}
          className="block aspect-[auto_4/3] w-full"
        />
        {current.handBox && <HandMark box={current.handBox} />}
      </div>
      <ul aria-label={t('monitoringCenter.alert.snapshots')} className="grid grid-cols-5 gap-2 sm:gap-3">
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
                className="block aspect-16/10 w-full rounded-[0.875rem] bg-muted object-cover outline-2 outline-offset-2 outline-transparent group-hover:outline-border group-focus-visible:outline-foreground group-aria-pressed:outline-brand group-aria-pressed:group-focus-visible:outline-foreground"
              />
              {formatOffset(secondsFromSignal(snapshot, alert))}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default SnapshotViewer
