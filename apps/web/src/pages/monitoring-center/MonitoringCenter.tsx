import { BellIcon, GearSixIcon, VideoCameraIcon, type Icon } from '@phosphor-icons/react'
import { countNew } from '@/domain/alerts/alerts.ts'
import PageHeader from '@/shared/components/PageHeader.tsx'
import Sidebar from '@/shared/components/Sidebar.tsx'
import AlertsSection from './components/AlertsSection.tsx'
import { useSection } from './hooks/useSection.ts'
import { sectionsFor, type Role, type Section } from './navigation.ts'
import { closedCount, locations, now, openAlerts, points, units } from './sampleData.ts'

const user: { name: string; role: Role } = { name: 'Marina', role: 'admin' }
const newAlerts = countNew(openAlerts)

const sections: Record<Section, { label: string; title: string; icon: Icon }> = {
  alerts: { label: 'Central', title: 'Central de monitoramento', icon: BellIcon },
  points: { label: 'Pontos', title: 'Pontos', icon: VideoCameraIcon },
  settings: { label: 'Configurações', title: 'Configurações', icon: GearSixIcon },
}

function MonitoringCenter() {
  const current = useSection(user.role)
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
            alerts={openAlerts}
            closedCount={closedCount}
            now={now}
          />
        ) : (
          <PageHeader title={sections[current].title} />
        )}
      </main>
    </div>
  )
}

export default MonitoringCenter
