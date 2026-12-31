import type { ReactNode } from 'react'
import { useRestOffScreen } from '../hooks/useRestOffScreen.ts'
import SiteFooter from './SiteFooter.tsx'
import SiteHeader, { type SitePageName } from './SiteHeader.tsx'
import './hero.css'

function SitePage({ current, hero, children }: { current: SitePageName; hero?: ReactNode; children: ReactNode }) {
  const main = useRestOffScreen<HTMLElement>()
  return (
    <div className="flex flex-1 flex-col font-app leading-[1.6]">
      <div className="mx-auto w-full max-w-480 px-3 pt-2 md:px-6 md:pt-4">
        <SiteHeader current={current} />
      </div>
      <main ref={main} className="flex-1">
        {hero && (
          <div className="mx-auto w-full max-w-480 px-3 select-none md:px-6 [&_img]:pointer-events-none [&_video]:pointer-events-none">
            {hero}
          </div>
        )}
        {children}
      </main>
      <SiteFooter />
    </div>
  )
}

export default SitePage
