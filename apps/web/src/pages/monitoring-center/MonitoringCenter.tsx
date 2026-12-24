import Sidebar from './components/Sidebar.tsx'
import { useSection } from './hooks/useSection.ts'
import type { Role, Section } from './navigation.ts'

// Placeholders until sign-in and alerts exist (ADR-015, ADR-016).
const user: { name: string; role: Role } = { name: 'Marina', role: 'admin' }
const newAlerts = 2

const titles: Record<Section, string> = {
  alerts: 'Central de monitoramento',
  points: 'Pontos',
  settings: 'Configurações',
}

function MonitoringCenter() {
  const section = useSection(user.role)

  return (
    <div className="flex min-h-dvh bg-sidebar font-app">
      <Sidebar current={section} role={user.role} userName={user.name} newAlerts={newAlerts} />
      <main className="my-3 mr-3 min-w-0 flex-1 rounded-[1.75rem] bg-background px-6 py-8 md:px-10 md:py-11">
        <h1 className="text-2xl leading-tight font-semibold tracking-[-0.02em] md:text-[2.5rem]">{titles[section]}</h1>
      </main>
    </div>
  )
}

export default MonitoringCenter
