import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils.ts'

function SectionTitle({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h2 className={cn('text-[2rem] leading-[1.15] font-bold tracking-[-0.02em] md:text-[2.5rem]', className)}>
      {children}
    </h2>
  )
}

export default SectionTitle
