import { BellIcon, GearSixIcon, VideoCameraIcon, type Icon } from '@phosphor-icons/react'
import { Suspense, use, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { countNew, loadAlerts } from '@/domain/alerts/alerts-service.ts'
import { describePoint, loadPoints } from '@/domain/points/points-service.ts'
import PageHeader from '@/shared/components/PageHeader.tsx'
import Sidebar from '@/shared/components/Sidebar.tsx'
import AlertDialog from './components/AlertDialog.tsx'
import AlertArrivalBanner from './components/AlertArrivalBanner.tsx'
import AlertArrivalDialog from './components/AlertArrivalDialog.tsx'
import AlertsSection from './components/AlertsSection.tsx'
import EnableWarningsDialog from './components/EnableWarningsDialog.tsx'
import PointsSection from './components/PointsSection.tsx'
import { useAlarm } from './hooks/useAlarm.ts'
import { useAlerts } from './hooks/useAlerts.ts'
import { useFlashingTitle } from './hooks/useFlashingTitle.ts'
import { useSection } from './hooks/useSection.ts'
import { useSystemNotification } from './hooks/useSystemNotification.ts'
import { useWarningPermission } from './hooks/useWarningPermission.ts'
import { sectionsFor, type Role, type Section } from './navigation.ts'

const user: { name: string; role: Role } = { name: 'Marina', role: 'admin' }

const sectionIcons: Record<Section, Icon> = { alerts: BellIcon, points: VideoCameraIcon, settings: GearSixIcon }

const loadData = () => Promise.all([loadPoints(), loadAlerts()])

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
  const current = useSection(user.role)
  const { audio, enable } = useWarningPermission()
  const { alerts, closedCount, arriving, opened, openAlert, recordCall, finishAlert, closeAlert } = useAlerts(
    alertsData,
    user.name,
    audio !== null,
  )
  const newAlerts = countNew(alerts)
  const arrivingPoint = arriving && describePoint(arriving.pointId, pointsData)
  const openedPoint = opened && describePoint(opened.alert.pointId, pointsData)
  useFlashingTitle(arriving ? t('monitoringCenter.newAlertTitle', { total: newAlerts }) : null)
  useAlarm(audio, arriving?.id ?? null, opened ? 'brief' : 'repeating')
  useSystemNotification(arriving?.id ?? null, t('monitoringCenter.newAlert'), arrivingPoint ? `${arrivingPoint.name} · ${arrivingPoint.place}` : '')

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
            closedCount={closedCount}
            now={pointsData.checkedAt}
            onOpenAlert={openAlert}
          />
        ) : current === 'points' ? (
          <PointsSection data={pointsData} alerts={alerts} />
        ) : (
          <PageHeader title={t(`monitoringCenter.sections.${current}.title`)} />
        )}
      </main>
      {!audio && !arriving && !opened && <EnableWarningsDialog onEnable={enable} />}
      {opened && openedPoint && (
        <AlertDialog
          key={opened.alert.id}
          alert={opened.alert}
          details={opened.details}
          pointName={openedPoint.name}
          place={openedPoint.place}
          address={openedPoint.address}
          banner={
            arriving &&
            arrivingPoint && (
              <AlertArrivalBanner pointName={arrivingPoint.name} onView={() => openAlert(arriving.id)} />
            )
          }
          onCall={recordCall}
          onFinish={finishAlert}
          onClose={closeAlert}
        />
      )}
      {!opened && arriving && arrivingPoint && (
        <AlertArrivalDialog
          pointName={arrivingPoint.name}
          place={arrivingPoint.place}
          receivedAt={arriving.createdAt}
          onView={() => openAlert(arriving.id)}
        />
      )}
    </div>
  )
}

export default MonitoringCenter
