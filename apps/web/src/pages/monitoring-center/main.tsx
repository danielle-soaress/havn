import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/shared/i18n/i18n.ts'
import '@/shared/theme/index.css'
import './monitoring-center.css'
import MonitoringCenter from './MonitoringCenter.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MonitoringCenter />
  </StrictMode>,
)
