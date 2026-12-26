import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/shared/i18n/i18n.ts'
import '@/shared/theme/index.css'
import './home.css'
import Home from './Home.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Home />
  </StrictMode>,
)
