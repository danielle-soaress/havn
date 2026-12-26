import { ShieldCheckIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/utils.ts'

function SecurityCheck({ className }: { className?: string }) {
  const { t } = useTranslation()
  return (
    <p
      className={cn(
        'flex h-14 items-center gap-3 rounded-lg bg-foreground/6 px-4 text-xs text-muted-foreground',
        className,
      )}
    >
      <ShieldCheckIcon aria-hidden className="size-5 shrink-0" />
      {t('access.securityCheck')}
    </p>
  )
}

export default SecurityCheck
