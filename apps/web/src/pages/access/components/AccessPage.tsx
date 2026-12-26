import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import wordmark from '@/shared/brand/havn-wordmark.svg'
import { links } from '@/shared/lib/links.ts'

function AccessPage({ showSignIn = true, children }: { showSignIn?: boolean; children: ReactNode }) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-1 flex-col font-app text-sm leading-[1.6]">
      <header className="flex h-18 shrink-0 items-center justify-between gap-4 px-6 md:px-12">
        <a href={links.home} className="rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <img src={wordmark} alt="Havn" className="h-6 w-auto md:h-7" />
        </a>
        {showSignIn && (
          <p className="text-muted-foreground">
            {t('access.hasAccount')}{' '}
            <a
              href={links.signIn}
              className="rounded-sm font-semibold text-brand-light outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {t('common.signIn')}
            </a>
          </p>
        )}
      </header>
      <main className="flex-1 px-6 pb-16">{children}</main>
    </div>
  )
}

export default AccessPage
