import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button.tsx'

function LoadFailed({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation()
  return (
    <main role="alert" className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center font-app">
      <h1 className="text-2xl leading-tight font-bold text-balance">{t('monitoringCenter.loadFailed.title')}</h1>
      <p className="max-w-[42ch] text-muted-foreground">{t('monitoringCenter.loadFailed.text')}</p>
      <Button onClick={onRetry} className="mt-2">
        {t('monitoringCenter.loadFailed.retry')}
      </Button>
    </main>
  )
}

export default LoadFailed
