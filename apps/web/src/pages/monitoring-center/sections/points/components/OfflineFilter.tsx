import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/utils.ts'
import StatusIcon from '../../../components/StatusIcon.tsx'

function OfflineFilter({ count, active, onChange }: { count: number; active: boolean; onChange: (active: boolean) => void }) {
  const { t } = useTranslation()

  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={() => onChange(!active)}
      className={cn(
        'inline-flex h-12 shrink-0 cursor-pointer items-center gap-2.5 rounded-full bg-muted pr-5 pl-4.5 text-base leading-none font-semibold outline-none hover:bg-[color-mix(in_oklch,var(--muted),var(--foreground)_6%)] focus-visible:ring-2 focus-visible:ring-ring',
        active && 'ring-2 ring-ring',
      )}
    >
      <StatusIcon status="offline" size="sm" />
      {t('monitoringCenter.status.offline')}
      <span className="text-muted-foreground">{count}</span>
    </button>
  )
}

export default OfflineFilter
