import { ArrowLeftIcon, CheckCircleIcon } from '@phosphor-icons/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { canRequestSnapshot, handlingCheck, lastOperatorName, snapshotRequestOf } from '@/domain/alerts/alerts-service.ts'
import type { Alert, AlertDetails, AlertOutcome } from '@/domain/alerts/alerts.ts'
import type { AlertLimits } from '@/domain/settings/settings.ts'
import Button from '@/shared/components/Button.tsx'
import Card from '@/shared/components/Card.tsx'
import IconButton from '@/shared/components/IconButton.tsx'
import { cn } from '@/shared/lib/utils.ts'
import AlertFacts from './AlertFacts.tsx'
import AlertHistory from './AlertHistory.tsx'
import CloseAlertForm from './CloseAlertForm.tsx'
import EmergencyCalls from './EmergencyCalls.tsx'
import HandlingNotice from './HandlingNotice.tsx'
import NoConnectionNotice from './NoConnectionNotice.tsx'
import PendingCloseNotice from './PendingCloseNotice.tsx'
import PreviousAlerts from './PreviousAlerts.tsx'
import SameCaseQuestion from './SameCaseQuestion.tsx'
import SnapshotRequestNotice from './SnapshotRequestNotice.tsx'
import SnapshotViewer from './SnapshotViewer.tsx'
import StatusBadge from './StatusBadge.tsx'

const noDetails: AlertDetails = { snapshots: [], events: [], gps: null, previous: [] }

function AlertPage({
  alert,
  details,
  pointName,
  place,
  address,
  cameras,
  waiting,
  connected,
  now,
  limits,
  onContinue,
  onSameCase,
  onAnotherCase,
  onCall,
  onRequestSnapshot,
  onConfirm,
  onFinish,
}: {
  alert: Alert
  details: AlertDetails | null
  pointName: string
  place: string
  address?: string
  cameras?: ReactNode
  waiting: ReactNode
  connected: boolean
  now: Date
  limits: AlertLimits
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
  const check = handlingCheck(alert, now, limits)
  const { snapshots, events, gps, previous } = details ?? noDetails
  const snapshotRequest = snapshotRequestOf({ events, snapshots }, now)

  useEffect(() => titleRef.current?.focus(), [])

  return (
    <div className="flex min-h-dvh bg-sidebar p-3 font-app">
      <main className="grid min-w-0 flex-1 gap-8 rounded-card bg-background p-4 md:p-7 xl:grid-cols-[minmax(0,1fr)_20.25rem] xl:pl-10">
        <div className="flex min-w-0 flex-col gap-6">
          <header className="flex items-center gap-4 md:gap-5">
            <IconButton
              href="#central"
              icon={ArrowLeftIcon}
              label={t('monitoringCenter.alert.backToCenter')}
              size="lg"
            />
            <div className="min-w-0 flex-1">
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
            {!connected && <NoConnectionNotice />}
          </header>
          {cameras}
          <div
            className={cn(
              'grid flex-1 gap-6 md:grid-cols-[minmax(0,1fr)_19.75rem] md:gap-8 xl:grid-cols-[minmax(0,max(20rem,calc((100dvh-var(--above))*1.15)))_minmax(19.75rem,1fr)]',
              cameras ? '[--above:22.75rem]' : '[--above:17.5rem]',
            )}
          >
            <div className="flex min-w-0 flex-col justify-between gap-6">
              {details ? (
                <SnapshotViewer alert={alert} snapshots={snapshots} />
              ) : (
                <Card level="tile" flush aria-busy className="aspect-4/3" />
              )}
              <AlertFacts alert={alert} address={address} gps={gps} />
            </div>
            <div className="flex min-w-0 flex-col gap-7">
              {pending ? (
                <PendingCloseNotice operatorName={lastOperatorName(events)} onContinue={onContinue} />
              ) : checking ? (
                <SameCaseQuestion onSame={onSameCase} onAnother={onAnotherCase} />
              ) : (
                <EmergencyCalls onCall={onCall} />
              )}
              <AlertHistory events={events} />
              <PreviousAlerts alerts={previous} />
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
                        variant="brand"
                        size="sm"
                        icon={CheckCircleIcon}
                        autoFocus={step === 'returned'}
                        onClick={() => setStep('closing')}
                      >
                        {t('monitoringCenter.alert.finish')}
                      </Button>
                      {!snapshotRequest && canRequestSnapshot(snapshots, limits) && (
                        <Button variant="neutral" size="sm" onClick={onRequestSnapshot}>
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
