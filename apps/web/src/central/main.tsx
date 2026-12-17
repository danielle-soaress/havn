import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import Central from './Central.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Central />
  </StrictMode>,
)
