import { BellIcon, GearSixIcon, VideoCameraIcon, type Icon } from '@phosphor-icons/react'
import Sidebar from '@/shared/components/Sidebar.tsx'
import { useSection } from './hooks/useSection.ts'
import { sectionsFor, type Role, type Section } from './navigation.ts'

// Placeholders until sign-in and alerts exist (ADR-015, ADR-016).
const user: { name: string; role: Role } = { name: 'Marina', role: 'admin' }
const newAlerts: number = 2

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
      <main className="my-3 mr-3 min-w-0 flex-1 rounded-[1.75rem] bg-background px-6 py-8 md:px-10 md:py-11">
        <h1 className="text-2xl leading-tight font-semibold tracking-[-0.02em] md:text-[2.5rem]">{sections[current].title}</h1>
      </main>
    </div>
  )
}

export default MonitoringCenter
