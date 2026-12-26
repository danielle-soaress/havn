import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/shared/i18n/i18n.ts'
import '@/shared/theme/index.css'
import DemoSignUp from './DemoSignUp.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DemoSignUp />
  </StrictMode>,
)
