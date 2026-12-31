import { BellIcon, ClockIcon, GearSixIcon, HeadsetIcon, VideoCameraIcon, type Icon } from '@phosphor-icons/react'
import { Suspense, use, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { alertsInCase, countNew, waitingAlerts } from '@/domain/alerts/alerts-service.ts'
import type { Alert } from '@/domain/alerts/alerts.ts'
import { describePoint } from '@/domain/points/points-service.ts'
import NoticeDialog from '@/shared/components/NoticeDialog.tsx'
import Sidebar from '@/shared/components/Sidebar.tsx'
import ActionFailureDialog from './components/ActionFailureDialog.tsx'
import AlertArrivalDialog from './components/AlertArrivalDialog.tsx'
import AlertPage from './components/AlertPage.tsx'
import CentralSection from './sections/central/CentralSection.tsx'
import CaseCameras from './components/CaseCameras.tsx'
import CreatePassword from './components/CreatePassword.tsx'
import CreatePin from './components/CreatePin.tsx'
import EnableWarningsDialog from './components/EnableWarningsDialog.tsx'
import LoadFailed from './components/LoadFailed.tsx'
import Loading from './components/Loading.tsx'
import NoConnectionNotice from './components/NoConnectionNotice.tsx'
import PointsSection from './sections/points/PointsSection.tsx'
import SettingsSection from './sections/settings/SettingsSection.tsx'
import WaitingAlerts from './components/WaitingAlerts.tsx'
import { useAlarm } from './hooks/useAlarm.ts'
import { useAlerts } from './hooks/useAlerts.ts'
import { useFlashingTitle } from './hooks/useFlashingTitle.ts'
import { useHash } from './hooks/useHash.ts'
import { useNow } from './hooks/useNow.ts'
import { useSignOut } from './hooks/useSignOut.ts'
import { useSystemNotification } from './hooks/useSystemNotification.ts'
import { useWarningPermission } from './hooks/useWarningPermission.ts'
import { loadCenter, type Center } from './lib/loadCenter.ts'
import { sectionFromHash, sectionsFor, type Section } from './navigation.ts'

const sectionIcons: Record<Section, Icon> = { central: BellIcon, points: VideoCameraIcon, settings: GearSixIcon }

function MonitoringCenter() {
  const [center, setCenter] = useState(loadCenter)
  const signOut = useSignOut()

  return (
    <Suspense fallback={<Loading />}>
      <CenterOrFailure center={center} onSignOut={signOut} onReload={() => setCenter(loadCenter())} />
    </Suspense>
  )
}

function CenterOrFailure({
  center,
  onSignOut,
  onReload,
}: {
  center: Promise<Center | null>
  onSignOut: () => void
  onReload: () => void
}) {
  const loaded = use(center)
  if (!loaded) return <LoadFailed onRetry={onReload} />
  return <LoadedMonitoringCenter {...loaded} onSignOut={onSignOut} />
}

function LoadedMonitoringCenter({
  user,
  pointsData: initialPoints,
  alerts: initialAlerts,
  limits: initialLimits,
  mustCreatePin: hadNoPin,
  mustCreatePassword: hadTemporaryPassword,
  onSignOut,
}: Center & { onSignOut: () => void }) {
  const { t } = useTranslation()
  const current = sectionFromHash(useHash(), user.role)
  const { audio, enable } = useWarningPermission()
  const [mustCreatePin, setMustCreatePin] = useState(hadNoPin)
  const [mustCreatePassword, setMustCreatePassword] = useState(hadTemporaryPassword)
  const [limits, setLimits] = useState(initialLimits)
  const now = useNow()
  const { connected, pointsData, alerts, notice, failure, inHands, opened, openAlert, ...actions } = useAlerts(
    initialAlerts,
    initialPoints,
    user,
    limits,
  )
  const describe = (alert: Alert) => {
    const { name, ...point } = describePoint(alert.pointId, pointsData)
    return { ...point, alert, pointName: name }
  }
  const newAlerts = countNew(alerts)
  const emergency = notice?.type === 'taken' || notice?.type === 'returned' ? null : notice
  const emergencyPoint = emergency && describe(emergency.alert)
  const emergencyId = emergency && `${emergency.type}-${emergency.alert.id}`
  const emergencyTitle = t(`monitoringCenter.notices.${emergency?.type ?? 'new'}`)
  const emergencyPlace = emergencyPoint ? `${emergencyPoint.pointName} · ${emergencyPoint.place}` : ''
  const openedPoint = opened && describePoint(opened.alert.pointId, pointsData)
  useFlashingTitle(
    emergency
      ? t('monitoringCenter.newAlertTitle', { total: newAlerts })
      : connected
        ? null
        : t('monitoringCenter.noConnection.tabTitle'),
  )
  useAlarm(
    audio,
    notice?.type === 'returned' ? notice.type : emergencyId,
    inHands || notice?.type === 'returned' ? 'brief' : 'repeating',
  )
  useSystemNotification(emergencyId, emergencyTitle, emergencyPlace)

  const warnings = (
    <>
      {!audio && !notice && <EnableWarningsDialog onEnable={enable} />}
      {emergency && emergencyPoint && !inHands && !failure && (
        <AlertArrivalDialog
          key={emergencyId}
          notice={emergency}
          pointName={emergencyPoint.pointName}
          place={emergencyPoint.place}
          onView={() => void openAlert(emergency.alert)}
        />
      )}
      {notice?.type === 'taken' && (
        <NoticeDialog
          tone="success"
          icon={HeadsetIcon}
          title={t('monitoringCenter.notices.taken', { name: notice.by ?? t('monitoringCenter.someone') })}
          action={t('monitoringCenter.notices.seeOthers')}
          onAction={actions.closeNotice}
        >
          <p className="mt-2 text-base text-muted-foreground">
            {describe(notice.alert).pointName} · {describe(notice.alert).locationName}
          </p>
        </NoticeDialog>
      )}
      {notice?.type === 'returned' && (
        <NoticeDialog
          tone="neutral"
          icon={ClockIcon}
          title={t('monitoringCenter.notices.returned')}
          action={t('monitoringCenter.notices.seeCenter')}
          onAction={actions.closeNotice}
        >
          <p className="mt-2 text-base text-muted-foreground">
            {t('monitoringCenter.notices.returnedText', { minutes: limits.alertResolveMinutes })}
          </p>
        </NoticeDialog>
      )}
      {failure && <ActionFailureDialog failure={failure} onClose={actions.closeFailure} />}
      <p role="status" className="sr-only">
        {inHands && emergency && `${emergencyTitle}: ${emergencyPlace}`}
      </p>
    </>
  )

  if (opened && openedPoint) {
    const waiting = waitingAlerts(alerts).map(describe)
    const inCase = alertsInCase(opened.alert, alerts)
    const isHere = ({ locationId }: { locationId?: string }) => !!inHands && locationId === openedPoint.locationId

    return (
      <>
        <AlertPage
          key={opened.alert.id}
          alert={opened.alert}
          details={opened.details}
          pointName={openedPoint.name}
          place={openedPoint.place}
          address={openedPoint.address}
          cameras={
            inCase.length > 1 && (
              <CaseCameras
                cameras={inCase.map(describe)}
                currentId={opened.alert.id}
                onSplit={() => void actions.markAsAnotherCase(opened.alert)}
              />
            )
          }
          waiting={
            <WaitingAlerts
              inHands={inHands && describe(inHands)}
              sameLocation={waiting.filter(isHere)}
              others={waiting.filter((item) => !isHere(item))}
              openedId={opened.alert.id}
              now={now}
              limits={limits}
              onOpenAlert={(alert) => void openAlert(alert)}
            />
          }
          connected={connected}
          now={now}
          limits={limits}
          onContinue={() => void actions.continueAlert(opened.alert)}
          onSameCase={() => void actions.markAsSameCase(opened.alert)}
          onAnotherCase={() => {
            if (inHands) void openAlert(inHands)
          }}
          onCall={(number) => void actions.recordCall(opened.alert, number)}
          onRequestSnapshot={() => void actions.requestSnapshot(opened.alert)}
          onConfirm={() => void actions.keepHandlingCase(opened.alert)}
          onFinish={(outcome) => void actions.finishAlert(opened.alert, outcome)}
        />
        {warnings}
      </>
    )
  }

  if (mustCreatePassword && !inHands && newAlerts === 0) {
    return (
      <>
        <CreatePassword
          notice={!connected && <NoConnectionNotice />}
          onCreated={() => setMustCreatePassword(false)}
          onSignOut={onSignOut}
        />
        {warnings}
      </>
    )
  }

  if (mustCreatePin && !inHands && newAlerts === 0) {
    return (
      <>
        <CreatePin
          notice={!connected && <NoConnectionNotice />}
          onCreated={() => setMustCreatePin(false)}
          onSignOut={onSignOut}
        />
        {warnings}
      </>
    )
  }

  const items = sectionsFor(user.role).map((section) => ({
    href: `#${section}`,
    label: t(`monitoringCenter.sections.${section}.label`),
    icon: sectionIcons[section],
    current: section === current,
    badge:
      section === 'central' ? { count: newAlerts, label: t('monitoringCenter.newAlertCount', { count: newAlerts }) } : undefined,
  }))

  return (
    <div className="flex min-h-dvh bg-sidebar font-app">
      <Sidebar items={items} userName={user.name} onSignOut={() => void actions.leave(onSignOut)} />
      <main className="my-3 mr-3 flex min-w-0 flex-1 flex-col gap-8 rounded-card bg-background px-4 py-8 md:px-10 md:pt-11 md:pb-10 xl:h-[calc(100dvh-1.5rem)] xl:min-h-160">
        {current === 'central' ? (
          <CentralSection
            title={t('monitoringCenter.sections.central.title')}
            units={pointsData.units}
            locations={pointsData.locations}
            points={pointsData.points}
            alerts={alerts}
            operatorId={user.id}
            connected={connected}
            now={now}
            limits={limits}
            addCameraHref={sectionsFor(user.role).includes('points') ? '#points' : undefined}
            onOpenAlert={(alert) => void openAlert(alert)}
          />
        ) : current === 'points' ? (
          <PointsSection
            data={pointsData}
            alerts={alerts}
            connected={connected}
            now={now}
            onAdded={() => void actions.reloadPoints()}
          />
        ) : current === 'settings' ? (
          <SettingsSection userId={user.id} onLimitsSaved={setLimits} />
        ) : null}
      </main>
      {warnings}
    </div>
  )
}

export default MonitoringCenter
