import { AlertDialog } from '@base-ui/react/alert-dialog'
import { BellIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/ui/button.tsx'
import { formatTime } from '@/shared/lib/time.ts'

function AlertArrivalDialog({
  pointName,
  place,
  receivedAt,
  onView,
}: {
  pointName: string
  place: string
  receivedAt: Date
  onView: () => void
}) {
  const { t } = useTranslation()
  return (
    <AlertDialog.Root open>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-50 bg-brand-ground/55 backdrop-blur-md" />
        <div aria-hidden className="alert-pulse pointer-events-none fixed inset-0 z-50" />
        <AlertDialog.Viewport className="fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4">
          <AlertDialog.Popup className="flex w-full max-w-130 animate-in flex-col items-center rounded-[1.75rem] border border-foreground/16 bg-card px-5 pt-9 pb-5 text-center font-app text-foreground shadow-[0_32px_96px] shadow-brand-ground/60 duration-350 outline-none fade-in zoom-in-97 slide-in-from-bottom-4 motion-reduce:animate-none sm:px-8 sm:pt-11 sm:pb-8">
            <span aria-hidden className="grid size-22 place-items-center rounded-full bg-destructive text-brand-ground">
              <BellIcon className="size-10" />
            </span>
            <AlertDialog.Title className="mt-7 text-3xl leading-tight font-bold tracking-[-0.02em] sm:text-[2.5rem]">
              {t('monitoringCenter.newAlert')}
            </AlertDialog.Title>
            <AlertDialog.Description
              render={<div />}
              className="mt-7 flex w-full flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-[1.25rem] bg-muted px-6 py-5 text-left"
            >
              <span>
                <span className="block text-lg leading-snug font-bold">{pointName}</span>
                <span className="mt-0.5 block text-base font-semibold">{place}</span>
              </span>
              <time
                dateTime={receivedAt.toISOString()}
                className="text-[3.25rem] leading-tight font-bold tracking-[-0.03em]"
              >
                {formatTime(receivedAt)}
              </time>
            </AlertDialog.Description>
            <Button onClick={onView} className="mt-6 h-13 w-full rounded-full text-base font-semibold">
              {t('monitoringCenter.viewAlert')}
            </Button>
          </AlertDialog.Popup>
        </AlertDialog.Viewport>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}

export default AlertArrivalDialog
