import { useId, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/utils.ts'

function PointsUnitGroup({
  name,
  parentName,
  locationCount,
  children,
}: {
  name?: string
  parentName?: string
  locationCount: number
  children: ReactNode
}) {
  const { t } = useTranslation()
  const titleId = useId()

  return (
    <section aria-labelledby={name && titleId}>
      {name && (
        <header className="sticky top-0 z-10 flex min-h-9 items-center gap-3 bg-background after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-3 after:bg-linear-to-b after:from-background after:from-40% after:to-transparent">
          <h2 id={titleId} className="min-w-0 text-xl leading-tight font-bold">
            {parentName && <span className="font-semibold text-muted-foreground">{parentName} · </span>}
            {name}
          </h2>
          <span className="shrink-0 pt-0.5 text-sm text-muted-foreground">
            {t('monitoringCenter.points.locationCount', { count: locationCount })}
          </span>
        </header>
      )}
      {locationCount > 0 && <div className={cn('grid gap-3 md:grid-cols-2 xl:grid-cols-3', name && 'mt-3')}>{children}</div>}
    </section>
  )
}

export default PointsUnitGroup
