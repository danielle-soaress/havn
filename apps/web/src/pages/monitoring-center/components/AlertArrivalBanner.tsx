import { BellIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/ui/button.tsx'

function AlertArrivalBanner({ pointName, onView }: { pointName: string; onView: () => void }) {
  const { t } = useTranslation()
  return (
    <div className="pointer-events-none fixed inset-x-3 top-3 z-10 flex justify-center sm:top-7">
      <div
        role="alert"
        className="pointer-events-auto flex max-w-full animate-in items-center gap-3.5 rounded-full bg-destructive max-sm:rounded-[1.875rem] py-2.5 pr-2.5 pl-5 text-base leading-tight text-brand-ground shadow-[0_12px_48px] shadow-destructive/35 duration-400 fade-in slide-in-from-top-6 motion-reduce:animate-none max-sm:w-full"
      >
        <BellIcon aria-hidden className="size-6 shrink-0" />
        <p className="flex min-w-0 flex-1 gap-x-3.5 max-sm:flex-col">
          <strong className="shrink-0 font-semibold">{t('monitoringCenter.newAlert')}</strong>
          <span className="line-clamp-2 max-sm:text-sm max-sm:leading-tight">{pointName}</span>
        </p>
        <Button
          onClick={onView}
          className="h-10 rounded-full bg-foreground px-4 font-semibold text-brand-ground hover:bg-foreground/85 focus-visible:ring-brand-ground sm:ml-2.5"
        >
          {t('monitoringCenter.viewAlert')}
        </Button>
      </div>
    </div>
  )
}

export default AlertArrivalBanner
