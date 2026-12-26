import type { ReactNode } from 'react'
import SiteFooter from './SiteFooter.tsx'
import SiteHeader, { type SitePageName } from './SiteHeader.tsx'

function SitePage({ current, hero, children }: { current: SitePageName; hero: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col font-app leading-[1.6]">
      <div className="mx-auto w-full max-w-480 px-3 pt-2 md:px-6 md:pt-4">
        <SiteHeader current={current} />
      </div>
      <main className="flex-1">
        <div className="mx-auto w-full max-w-480 px-3 md:px-6">{hero}</div>
        {children}
      </main>
      <SiteFooter />
    </div>
  )
}

export default SitePage
