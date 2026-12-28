import { ArrowLeftIcon, CheckCircleIcon } from '@phosphor-icons/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { canRequestSnapshot, handlingCheck, lastOperatorName } from '@/domain/alerts/alerts-service.ts'
import type { Alert, AlertDetails, AlertOutcome, SnapshotRequest } from '@/domain/alerts/alerts.ts'
import { Button } from '@/shared/components/ui/button.tsx'
import { cn } from '@/shared/lib/utils.ts'
import AlertFacts from './AlertFacts.tsx'
import AlertHistory from './AlertHistory.tsx'
import CloseAlertForm from './CloseAlertForm.tsx'
import EmergencyCalls from './EmergencyCalls.tsx'
import HandlingNotice from './HandlingNotice.tsx'
import PendingCloseNotice from './PendingCloseNotice.tsx'
import PreviousAlerts from './PreviousAlerts.tsx'
import SameCaseQuestion from './SameCaseQuestion.tsx'
import SnapshotRequestNotice from './SnapshotRequestNotice.tsx'
import SnapshotViewer from './SnapshotViewer.tsx'
import StatusBadge from './StatusBadge.tsx'

function AlertPage({
  alert,
  details,
  snapshotRequest,
  pointName,
  place,
  address,
  cameras,
  waiting,
  now,
  onContinue,
  onSameCase,
  onAnotherCase,
  onCall,
  onRequestSnapshot,
  onConfirm,
  onFinish,
}: {
  alert: Alert
  details: AlertDetails
  snapshotRequest?: SnapshotRequest
  pointName: string
  place: string
  address?: string
  cameras?: ReactNode
  waiting: ReactNode
  now: Date
  onContinue: () => void
  onSameCase: () => void
  onAnotherCase: () => void
  onCall: (number: string) => void
  onRequestSnapshot: () => void
  onConfirm: () => void
  onFinish: (outcome: AlertOutcome) => void
}) {
  const { t } = useTranslation()
  const titleRef = useRef<HTMLHeadingElement>(null)
  const [step, setStep] = useState<'handling' | 'closing' | 'returned'>('handling')
  const pending = alert.status === 'pending_close'
  const checking = alert.status === 'new'
  const check = handlingCheck(alert, now)

  useEffect(() => titleRef.current?.focus(), [])

  return (
    <div className="flex min-h-dvh bg-sidebar p-3 font-app">
      <main className="grid min-w-0 flex-1 gap-8 rounded-[1.75rem] bg-background p-4 md:p-7 xl:grid-cols-[minmax(0,1fr)_20.25rem] xl:pl-10">
        <div className="flex min-w-0 flex-col gap-6">
          <header className="flex items-center gap-4 md:gap-5">
            <a
              href="#central"
              aria-label={t('monitoringCenter.alert.backToCenter')}
              className="grid size-12 shrink-0 place-items-center rounded-full bg-muted outline-none hover:bg-[color-mix(in_oklch,var(--muted),var(--foreground)_6%)] focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowLeftIcon aria-hidden className="size-5.5" />
            </a>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
                <h1
                  ref={titleRef}
                  tabIndex={-1}
                  className="text-2xl leading-tight font-bold tracking-[-0.02em] outline-none md:text-[2rem]"
                >
                  {pointName}
                </h1>
                <StatusBadge status={alert.status} />
              </div>
              <p className="mt-1 text-base leading-snug text-muted-foreground">{place}</p>
            </div>
          </header>
          {cameras}
          <div
            className={cn(
              'grid flex-1 gap-6 md:grid-cols-[minmax(0,1fr)_19.75rem] md:gap-8 xl:grid-cols-[minmax(0,max(20rem,calc((100dvh-var(--above))*1.15)))_minmax(19.75rem,1fr)]',
              cameras ? '[--above:22.75rem]' : '[--above:17.5rem]',
            )}
          >
            <div className="flex min-w-0 flex-col justify-between gap-6">
              <SnapshotViewer alert={alert} snapshots={details.snapshots} />
              <AlertFacts alert={alert} address={address} gps={details.gps} />
            </div>
            <div className="flex min-w-0 flex-col gap-7">
              {pending ? (
                <PendingCloseNotice operatorName={lastOperatorName(details.events)} onContinue={onContinue} />
              ) : checking ? (
                <SameCaseQuestion onSame={onSameCase} onAnother={onAnotherCase} />
              ) : (
                <EmergencyCalls onCall={onCall} />
              )}
              <AlertHistory events={details.events} />
              <PreviousAlerts alerts={details.previous} />
              {!pending && !checking && (
                <div className="mt-auto flex flex-col gap-4">
                  {check && step !== 'closing' && <HandlingNotice check={check} onConfirm={onConfirm} />}
                  {snapshotRequest && step !== 'closing' && (
                    <SnapshotRequestNotice request={snapshotRequest} onRequest={onRequestSnapshot} />
                  )}
                  {step === 'closing' ? (
                    <CloseAlertForm onFinish={onFinish} onBack={() => setStep('returned')} />
                  ) : (
                    <div className="grid auto-cols-fr grid-flow-col gap-2">
                      <Button
                        autoFocus={step === 'returned'}
                        onClick={() => setStep('closing')}
                        className="h-10 rounded-full"
                      >
                        <CheckCircleIcon aria-hidden className="size-5" />
                        {t('monitoringCenter.alert.finish')}
                      </Button>
                      {!snapshotRequest && canRequestSnapshot(details.snapshots) && (
                        <Button variant="neutral" onClick={onRequestSnapshot} className="h-10 rounded-full">
                          {t('monitoringCenter.alert.requestSnapshot')}
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
        {waiting}
      </main>
    </div>
  )
}

export default AlertPage
