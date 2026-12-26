import { BellIcon, GearSixIcon, VideoCameraIcon, type Icon } from '@phosphor-icons/react'
import { countNew } from '@/domain/alerts/alerts.ts'
import { describePoint } from '@/domain/points/points.ts'
import PageHeader from '@/shared/components/PageHeader.tsx'
import Sidebar from '@/shared/components/Sidebar.tsx'
import AlertDialog from './components/AlertDialog.tsx'
import AlertArrivalBanner from './components/AlertArrivalBanner.tsx'
import AlertArrivalDialog from './components/AlertArrivalDialog.tsx'
import AlertsSection from './components/AlertsSection.tsx'
import EnableWarningsDialog from './components/EnableWarningsDialog.tsx'
import { useAlarm } from './hooks/useAlarm.ts'
import { useFlashingTitle } from './hooks/useFlashingTitle.ts'
import { useSampleAlerts } from './hooks/useSampleAlerts.ts'
import { useSection } from './hooks/useSection.ts'
import { useSystemNotification } from './hooks/useSystemNotification.ts'
import { useWarningPermission } from './hooks/useWarningPermission.ts'
import { sectionsFor, type Role, type Section } from './navigation.ts'
import { locations, now, points, units } from './sampleData.ts'

const user: { name: string; role: Role } = { name: 'Marina', role: 'admin' }

const sections: Record<Section, { label: string; title: string; icon: Icon }> = {
  alerts: { label: 'Central', title: 'Central de monitoramento', icon: BellIcon },
  points: { label: 'Pontos', title: 'Pontos', icon: VideoCameraIcon },
  settings: { label: 'Configurações', title: 'Configurações', icon: GearSixIcon },
}

function MonitoringCenter() {
  const current = useSection(user.role)
  const { audio, enable } = useWarningPermission()
  const { alerts, closedCount, arriving, opened, openAlert, recordCall, finishAlert, closeAlert } = useSampleAlerts(
    user.name,
    audio !== null,
  )
  const newAlerts = countNew(alerts)
  const arrivingPoint = arriving && describePoint(arriving.pointId, { points, locations, units })
  const openedPoint = opened && describePoint(opened.alert.pointId, { points, locations, units })
  useFlashingTitle(arriving ? `(${newAlerts}) Novo alerta · Havn` : null)
  useAlarm(audio, arriving?.id ?? null, opened ? 'brief' : 'repeating')
  useSystemNotification(arriving?.id ?? null, arrivingPoint ? `${arrivingPoint.name} · ${arrivingPoint.place}` : '')

  const items = sectionsFor(user.role).map((section) => ({
    href: `#${section}`,
    label: sections[section].label,
    icon: sections[section].icon,
    current: section === current,
    badge:
      section === 'alerts'
        ? { count: newAlerts, label: newAlerts === 1 ? 'alerta novo' : 'alertas novos' }
        : undefined,
  }))

  return (
    <div className="flex min-h-dvh bg-sidebar font-app">
      <Sidebar items={items} userName={user.name} signOutHref={import.meta.env.BASE_URL} />
      <main className="my-3 mr-3 flex min-w-0 flex-1 flex-col gap-8 rounded-[1.75rem] bg-background px-4 py-8 md:px-10 md:pt-11 md:pb-10 xl:h-[calc(100dvh-1.5rem)] xl:min-h-160">
        {current === 'alerts' ? (
          <AlertsSection
            title={sections.alerts.title}
            units={units}
            locations={locations}
            points={points}
            alerts={alerts}
            closedCount={closedCount}
            now={now}
            onOpenAlert={openAlert}
          />
        ) : (
          <PageHeader title={sections[current].title} />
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
