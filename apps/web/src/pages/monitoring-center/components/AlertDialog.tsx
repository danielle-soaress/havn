import { Dialog } from '@base-ui/react/dialog'
import { CheckCircleIcon, XIcon } from '@phosphor-icons/react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { showsBothTimes } from '@/domain/alerts/alerts-service.ts'
import type { AlertDetails, AlertOutcome, OpenAlert } from '@/domain/alerts/alerts.ts'
import InfoAccordion from '@/shared/components/InfoAccordion.tsx'
import { Button } from '@/shared/components/ui/button.tsx'
import { formatTimeWithSeconds } from '@/shared/lib/time.ts'
import { cn } from '@/shared/lib/utils.ts'
import AlertHistory from './AlertHistory.tsx'
import AlertLocation from './AlertLocation.tsx'
import CloseAlertForm from './CloseAlertForm.tsx'
import EmergencyCalls from './EmergencyCalls.tsx'
import SnapshotViewer from './SnapshotViewer.tsx'
import StatusBadge from './StatusBadge.tsx'

function AlertDialog({
  alert,
  details,
  pointName,
  place,
  address,
  banner,
  onCall,
  onFinish,
  onClose,
}: {
  alert: OpenAlert
  details: AlertDetails
  pointName: string
  place: string
  address?: string
  banner?: ReactNode
  onCall: (number: string) => void
  onFinish: (outcome: AlertOutcome) => void
  onClose: () => void
}) {
  const { t } = useTranslation()
  const [openInfo, setOpenInfo] = useState<string | null>(null)
  const [step, setStep] = useState<'handling' | 'closing' | 'returned'>('handling')

  const times = [
    { label: t('monitoringCenter.alert.received'), at: alert.createdAt },
    ...(showsBothTimes(alert) ? [{ label: t('monitoringCenter.alert.detected'), at: alert.detectedAt }] : []),
  ]

  const call = (number: string) => {
    setOpenInfo('location')
    onCall(number)
  }

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-background/75 backdrop-blur-sm" />
        <Dialog.Viewport
          className={cn(
            'fixed inset-0 z-40 grid place-items-center overflow-y-auto p-3 sm:p-6',
            banner && 'max-md:pt-24 [@media(max-height:54rem)]:pt-25',
          )}
        >
          <Dialog.Popup className="w-full max-w-245.5 font-app outline-none">
            {banner}
            <div className="relative grid animate-in gap-6 rounded-[1.75rem] border border-border bg-card p-4 text-sm text-foreground shadow-[0_32px_96px] shadow-background/60 duration-250 fade-in zoom-in-97 motion-reduce:animate-none md:grid-cols-[minmax(0,21rem)_minmax(0,1fr)] md:gap-7 md:p-6">
              <div className="flex min-w-0 flex-col gap-5 md:pt-2 md:pl-1">
                <header>
                  <div className="flex items-start justify-between gap-3">
                    <Dialog.Title className="min-w-0 text-2xl leading-tight font-bold tracking-[-0.01em]">
                      {pointName}
                    </Dialog.Title>
                    <span className="mt-0.5 flex">
                      <StatusBadge status={alert.status} />
                    </span>
                  </div>
                  <Dialog.Description className="mt-1.5 text-base leading-snug text-muted-foreground">
                    {place}
                  </Dialog.Description>
                  <p className="mt-3.5 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
                    {times.map(({ label, at }) => (
                      <span key={label}>
                        {label}{' '}
                        <time dateTime={at.toISOString()} className="ml-0.5 text-foreground tabular-nums">
                          {formatTimeWithSeconds(at)}
                        </time>
                      </span>
                    ))}
                  </p>
                </header>
                <InfoAccordion
                  open={openInfo}
                  onOpenChange={setOpenInfo}
                  items={[
                    {
                      value: 'location',
                      label: t('monitoringCenter.alert.location'),
                      content: <AlertLocation place={place} address={address} gps={details.gps} />,
                    },
                    { value: 'history', label: t('monitoringCenter.alert.history'), content: <AlertHistory events={details.events} /> },
                  ]}
                />
                {step === 'closing' ? (
                  <div className="mt-auto">
                    <CloseAlertForm onFinish={onFinish} onBack={() => setStep('returned')} />
                  </div>
                ) : (
                  <>
                    <EmergencyCalls onCall={call} />
                    <Button
                      autoFocus={step === 'returned'}
                      onClick={() => setStep('closing')}
                      className="mt-auto h-10 self-start rounded-full font-semibold"
                    >
                      <CheckCircleIcon aria-hidden className="size-5" />
                      {t('monitoringCenter.alert.finish')}
                    </Button>
                  </>
                )}
              </div>
              <div className="min-w-0 max-md:order-first">
                <SnapshotViewer alert={alert} snapshots={details.snapshots} />
              </div>
              <Dialog.Close
                aria-label={t('common.close')}
                className="absolute top-6 right-6 grid size-11 place-items-center rounded-full bg-muted outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring md:top-8 md:right-8 min-[70rem]:top-0 min-[70rem]:-right-16 min-[70rem]:size-12"
              >
                <XIcon aria-hidden className="size-5" />
              </Dialog.Close>
            </div>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export default AlertDialog
