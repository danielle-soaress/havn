import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/utils.ts'

function StepProgress({ step, total }: { step: number; total: number }) {
  const { t } = useTranslation()
  return (
    <p className="flex h-5 items-center gap-1.5 text-xs text-muted-foreground">
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          aria-hidden
          className={cn('h-1 w-8 rounded-full', index < step ? 'bg-brand' : 'bg-foreground/14')}
        />
      ))}
      <span className="ml-2">{t('common.step', { step, total })}</span>
    </p>
  )
}

export default StepProgress
