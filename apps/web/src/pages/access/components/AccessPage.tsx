import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import TextLink from '@/shared/components/TextLink.tsx'
import { links } from '@/shared/lib/links.ts'
import { cn } from '@/shared/lib/utils.ts'

const columns = {
  narrow: 'lg:grid-cols-[1fr_35rem] xl:grid-cols-[1fr_max(37.5rem,38%)]',
  medium: 'lg:grid-cols-2',
  wide: 'lg:grid-cols-[2fr_3fr]',
}

function AccessPage({
  panel,
  form = 'narrow',
  showSignIn = true,
  hidden = false,
  children,
}: {
  panel: ReactNode
  form?: keyof typeof columns
  showSignIn?: boolean
  hidden?: boolean
  children: ReactNode
}) {
  const { t } = useTranslation()
  return (
    <div hidden={hidden} className={cn('grid flex-1 font-app text-sm leading-[1.6]', columns[form])}>
      {panel}
      <main
        className={cn(
          'relative -mt-px flex min-w-0 flex-col gap-10 bg-background px-6 py-12 md:px-18 lg:mt-0 lg:-ml-px',
          form !== 'narrow' && 'lg:px-12 xl:px-18',
        )}
      >
        {showSignIn && (
          <p className="flex flex-wrap items-center gap-x-4 text-muted-foreground lg:self-end">
            {t('access.hasAccount')}
            <TextLink href={links.signIn} tone="brand">
              {t('common.signIn')}
            </TextLink>
          </p>
        )}
        <div className="my-auto flex flex-col gap-8">{children}</div>
      </main>
    </div>
  )
}

export default AccessPage
