import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/shared/theme/index.css'
import Use from './Use.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Use />
  </StrictMode>,
)
