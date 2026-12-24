import type { ReactNode } from 'react'

function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="flex min-h-12 shrink-0 flex-wrap items-center justify-between gap-4">
      <h1 className="text-2xl leading-tight font-semibold tracking-[-0.02em] md:text-[2.5rem]">{title}</h1>
      {children}
    </header>
  )
}

export default PageHeader
