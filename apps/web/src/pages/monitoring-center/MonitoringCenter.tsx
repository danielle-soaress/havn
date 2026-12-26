import { BellIcon, GearSixIcon, VideoCameraIcon, type Icon } from '@phosphor-icons/react'
import { Suspense, use, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { alertsInCase, countNew, loadAlerts, waitingAlerts } from '@/domain/alerts/alerts-service.ts'
import type { Alert, Operator } from '@/domain/alerts/alerts.ts'
import { describePoint, loadPoints } from '@/domain/points/points-service.ts'
import PageHeader from '@/shared/components/PageHeader.tsx'
import Sidebar from '@/shared/components/Sidebar.tsx'
import AlertArrivalDialog from './components/AlertArrivalDialog.tsx'
import AlertPage from './components/AlertPage.tsx'
import AlertsSection from './components/AlertsSection.tsx'
import CaseCameras from './components/CaseCameras.tsx'
import EnableWarningsDialog from './components/EnableWarningsDialog.tsx'
import PointsSection from './components/PointsSection.tsx'
import WaitingAlerts from './components/WaitingAlerts.tsx'
import { sampleScene } from './config.ts'
import { useAlarm } from './hooks/useAlarm.ts'
import { useAlerts } from './hooks/useAlerts.ts'
import { useFlashingTitle } from './hooks/useFlashingTitle.ts'
import { useHash } from './hooks/useHash.ts'
import { useNow } from './hooks/useNow.ts'
import { useSystemNotification } from './hooks/useSystemNotification.ts'
import { useWarningPermission } from './hooks/useWarningPermission.ts'
import { sectionFromHash, sectionsFor, type Role, type Section } from './navigation.ts'

const user: Operator & { role: Role } = { id: 'marina', name: 'Marina', role: 'admin' }

const sectionIcons: Record<Section, Icon> = { alerts: BellIcon, points: VideoCameraIcon, settings: GearSixIcon }

const loadData = () =>
  Promise.all([
    loadPoints(),
    loadAlerts(import.meta.env.VITE_APP_ENV === 'prod' ? null : sampleScene(window.location.search)),
  ])

function MonitoringCenter() {
  const [data] = useState(loadData)

  return (
    <Suspense fallback={null}>
      <LoadedMonitoringCenter data={data} />
    </Suspense>
  )
}

function LoadedMonitoringCenter({ data }: { data: ReturnType<typeof loadData> }) {
  const [pointsData, alertsData] = use(data)
  const { t } = useTranslation()
  const current = sectionFromHash(useHash(), user.role)
  const { audio, enable } = useWarningPermission()
  const now = useNow()
  const { alerts, arriving, inHands, opened, openAlert, continueAlert, joinCase, splitCase, recordCall, finishAlert } =
    useAlerts(alertsData, pointsData.points, user, audio !== null)
  const newAlerts = countNew(alerts)
  const arrivingPoint = arriving && describePoint(arriving.pointId, pointsData)
  const openedPoint = opened && describePoint(opened.alert.pointId, pointsData)
  useFlashingTitle(arriving ? t('monitoringCenter.newAlertTitle', { total: newAlerts }) : null)
  useAlarm(audio, arriving?.id ?? null, inHands ? 'brief' : 'repeating')
  useSystemNotification(arriving?.id ?? null, t('monitoringCenter.newAlert'), arrivingPoint ? `${arrivingPoint.name} · ${arrivingPoint.place}` : '')

  const warnings = (
    <>
      {!audio && !arriving && <EnableWarningsDialog onEnable={enable} />}
      {arriving && arrivingPoint && !inHands && (
        <AlertArrivalDialog
          pointName={arrivingPoint.name}
          place={arrivingPoint.place}
          receivedAt={arriving.createdAt}
          onView={() => void openAlert(arriving)}
        />
      )}
      <p role="status" className="sr-only">
        {inHands && arrivingPoint && `${t('monitoringCenter.newAlert')}: ${arrivingPoint.name} · ${arrivingPoint.place}`}
      </p>
    </>
  )

  if (opened && openedPoint) {
    const describe = (alert: Alert) => {
      const { name, ...point } = describePoint(alert.pointId, pointsData)
      return { ...point, alert, pointName: name }
    }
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
                onSplit={() => void splitCase(opened.alert)}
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
              onOpenAlert={(alert) => void openAlert(alert)}
            />
          }
          onContinue={() => void continueAlert(opened.alert)}
          onSameCase={() => void joinCase(opened.alert)}
          onAnotherCase={() => {
            if (inHands) void openAlert(inHands)
          }}
          onCall={(number) => recordCall(opened.alert, number)}
          onFinish={(outcome) => void finishAlert(opened.alert, outcome)}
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
      section === 'alerts' ? { count: newAlerts, label: t('monitoringCenter.newAlertCount', { count: newAlerts }) } : undefined,
  }))

  return (
    <div className="flex min-h-dvh bg-sidebar font-app">
      <Sidebar items={items} userName={user.name} signOutHref={import.meta.env.BASE_URL} />
      <main className="my-3 mr-3 flex min-w-0 flex-1 flex-col gap-8 rounded-[1.75rem] bg-background px-4 py-8 md:px-10 md:pt-11 md:pb-10 xl:h-[calc(100dvh-1.5rem)] xl:min-h-160">
        {current === 'alerts' ? (
          <AlertsSection
            title={t('monitoringCenter.sections.alerts.title')}
            units={pointsData.units}
            locations={pointsData.locations}
            points={pointsData.points}
            alerts={alerts}
            operatorId={user.id}
            now={pointsData.checkedAt}
            onOpenAlert={(alert) => void openAlert(alert)}
          />
        ) : current === 'points' ? (
          <PointsSection data={pointsData} alerts={alerts} />
        ) : (
          <PageHeader title={t(`monitoringCenter.sections.${current}.title`)} />
        )}
      </main>
      {warnings}
    </div>
  )
}

export default MonitoringCenter
