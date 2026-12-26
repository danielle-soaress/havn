import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils.ts'

function SiteContainer({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('mx-auto w-full max-w-300 px-6 md:px-8', className)}>{children}</div>
}

export default SiteContainer
