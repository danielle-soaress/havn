import { StrictMode, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'

export function showPage(page: ReactNode) {
  const root = createRoot(document.getElementById('root')!)
  flushSync(() => root.render(<StrictMode>{page}</StrictMode>))
}
