import { VideoCameraIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { hideCredential } from '@/domain/points/points-service.ts'
import Button from '@/shared/components/Button.tsx'
import IconCircle from '@/shared/components/IconCircle.tsx'
import { cn } from '@/shared/lib/utils.ts'

function CredentialCard({ name, code, connected }: { name: string; code: string; connected: boolean }) {
  const { t } = useTranslation()
  const [copy, setCopy] = useState<'copied' | 'copyFailed' | null>(null)

  async function copyCredential() {
    try {
      await navigator.clipboard.writeText(code)
      setCopy('copied')
    } catch {
      setCopy('copyFailed')
    }
  }

  const status = connected ? 'connected' : copy === 'copyFailed' ? 'copyFailed' : 'waiting'

  return (
    <li className="flex min-h-19 flex-wrap items-center gap-x-4 gap-y-3 rounded-tile bg-muted px-4 py-3">
      <IconCircle icon={VideoCameraIcon} tone={connected ? 'brand' : 'dashed'} size="lg" />
      <div className="min-w-0 flex-1 basis-36">
        <p className="truncate text-base leading-snug font-semibold">{name}</p>
        <p
          role="status"
          className={cn(
            'text-sm leading-snug text-muted-foreground',
            status === 'connected' && 'text-brand-light',
            status === 'copyFailed' && 'text-destructive',
          )}
        >
          {t(`monitoringCenter.points.connect.${status}`)}
        </p>
      </div>
      {!connected && (
        <div className="flex items-center gap-3.5">
          <span aria-hidden className="text-sm font-semibold text-brand-light">
            {hideCredential(code)}
          </span>
          <Button
            variant="soft"
            size="sm"
            aria-label={t('monitoringCenter.points.connect.copyFor', { name })}
            onClick={() => void copyCredential()}
            className="min-w-22"
          >
            {t(copy === 'copied' ? 'monitoringCenter.points.connect.copied' : 'monitoringCenter.points.connect.copy')}
          </Button>
        </div>
      )}
    </li>
  )
}

export default CredentialCard
