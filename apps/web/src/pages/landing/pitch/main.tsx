import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/shared/i18n/i18n.ts'
import '@/shared/theme/index.css'
import Pitch from './Pitch.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Pitch />
  </StrictMode>,
)
