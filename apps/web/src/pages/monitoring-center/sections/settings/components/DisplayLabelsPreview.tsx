import {
  BuildingsIcon,
  BusIcon,
  CaretDownIcon,
  FolderSimpleIcon,
  StorefrontIcon,
  type Icon,
} from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import type { DisplayLabel } from '@/domain/settings/settings.ts'
import Card from '@/shared/components/Card.tsx'
import { cn } from '@/shared/lib/utils.ts'

const levels: { label: Exclude<DisplayLabel, 'remote'>; icon: Icon; depth: number; open?: boolean }[] = [
  { label: 'firstUnit', icon: FolderSimpleIcon, depth: 1, open: true },
  { label: 'secondUnit', icon: FolderSimpleIcon, depth: 2, open: true },
  { label: 'vehicle', icon: BusIcon, depth: 3 },
  { label: 'fixedSite', icon: StorefrontIcon, depth: 1 },
]

function DisplayLabelsPreview({
  organizationName,
  labels,
}: {
  organizationName: string
  labels: Record<DisplayLabel, string>
}) {
  const { t } = useTranslation()
  const rows = [
    { key: 'organization', icon: BuildingsIcon, depth: 0, open: true, name: organizationName, detail: '' },
    ...levels.map(({ label, icon, depth, open }) => ({
      key: label,
      icon,
      depth,
      open,
      name: t(`monitoringCenter.settings.organization.examples.${label}`, { label: labels[label] }),
      detail: labels[label],
    })),
  ]

  return (
    <Card
      as="ul"
      level="tile"
      flush
      aria-label={t('monitoringCenter.settings.organization.preview')}
      className="flex min-w-0 flex-col gap-0.5 px-2 py-3 text-sm"
    >
      {rows.map(({ key, icon: LevelIcon, depth, open, name, detail }) => (
        <li
          key={key}
          style={{ paddingLeft: `${0.75 + depth * 1.25}rem` }}
          className="flex h-10 items-center gap-2 pr-3"
        >
          <CaretDownIcon aria-hidden className={cn('size-icon-sm shrink-0 text-muted-foreground', !open && 'invisible')} />
          <LevelIcon aria-hidden className="size-icon shrink-0 text-muted-foreground" />
          <span className={cn('min-w-0 truncate', depth === 0 && 'font-semibold')}>{name}</span>
          {detail && (
            <span className="ml-auto max-w-1/2 shrink-0 truncate pl-2 text-xs text-muted-foreground">{detail}</span>
          )}
        </li>
      ))}
    </Card>
  )
}

export default DisplayLabelsPreview
