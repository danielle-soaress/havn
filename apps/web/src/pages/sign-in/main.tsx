import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/shared/theme/index.css'
import SignIn from './SignIn.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SignIn />
  </StrictMode>,
)
