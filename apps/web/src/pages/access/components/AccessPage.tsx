import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import TextLink from '@/shared/components/TextLink.tsx'
import { links } from '@/shared/lib/links.ts'

function AccessPage({
  panel,
  showSignIn = true,
  otherSignUp,
  hidden = false,
  children,
}: {
  panel: ReactNode
  showSignIn?: boolean
  otherSignUp?: ReactNode
  hidden?: boolean
  children: ReactNode
}) {
  const { t } = useTranslation()
  return (
    <div hidden={hidden} className="grid flex-1 font-app text-sm leading-[1.6] lg:grid-cols-[11fr_9fr]">
      {panel}
      <main className="relative -mt-px flex min-w-0 flex-col gap-8 bg-background px-6 py-12 md:px-18 lg:mt-0 lg:-ml-px lg:px-[2.5vw]">
        {showSignIn && (
          <div className="@container">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
              {otherSignUp}
              <p className="flex items-center gap-x-4 text-muted-foreground">
                <span className="sr-only @md:not-sr-only">{t('access.hasAccount')}</span>
                <TextLink href={links.signIn} tone="brand">
                  {t('common.signIn')}
                </TextLink>
              </p>
            </div>
          </div>
        )}
        <div className="my-auto flex flex-col gap-8">{children}</div>
      </main>
    </div>
  )
}

export default AccessPage
