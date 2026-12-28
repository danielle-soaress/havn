import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/utils.ts'

function ComingSoon({ children, className }: { children?: string; className?: string }) {
  const { t } = useTranslation()
  return (
    <p
      className={cn(
        'flex w-full items-center justify-center rounded-tile bg-foreground/6 p-4 text-center text-xs leading-snug text-muted-foreground',
        className,
      )}
    >
      {children ? t('landing.comingSoonDetail', { detail: children }) : t('common.comingSoon')}
    </p>
  )
}

export default ComingSoon
