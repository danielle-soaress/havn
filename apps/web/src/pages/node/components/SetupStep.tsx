import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import appIcon from '@/shared/brand/havn-app-icon.svg'
import Card from '@/shared/components/Card.tsx'
import { links } from '@/shared/lib/links.ts'
import { cn } from '@/shared/lib/utils.ts'

const STEPS = 2

function SetupStep({
  step,
  title,
  text,
  wide,
  back,
  action,
  children,
}: {
  step?: number
  title: string
  text: string
  wide?: boolean
  back?: ReactNode
  action?: ReactNode
  children?: ReactNode
}) {
  const { t } = useTranslation()
  return (
    <div className="flex min-h-dvh flex-col gap-8 px-6 py-10 font-app text-sm leading-normal md:px-12">
      <a href={links.home} className="focus-ring flex w-fit items-center gap-3 rounded-focus text-base font-semibold">
        <img src={appIcon} alt="" className="size-8 rounded-focus" />
        Havn
      </a>
      <main className="my-auto flex justify-center">
        <Card className={cn('flex w-full flex-col md:p-8', wide ? 'max-w-230' : 'max-w-160')}>
          {step && (
            <p className="mb-4 flex h-5 items-center gap-1.5 text-xs text-muted-foreground">
              {Array.from({ length: STEPS }, (_, index) => (
                <span
                  key={index}
                  aria-hidden
                  className={cn('h-1 w-8 rounded-full', index < step ? 'bg-brand' : 'bg-foreground/14')}
                />
              ))}
              <span className="ml-2">{t('node.connect.step', { step, total: STEPS })}</span>
            </p>
          )}
          <h1 className="text-2xl leading-tight font-bold">{title}</h1>
          <p className="mt-1.5 text-base leading-snug text-muted-foreground">{text}</p>
          <div className="mt-6">{children}</div>
          {(back || action) && (
            <div className="mt-7 flex items-center justify-between gap-4">
              <div className="-ml-4">{back}</div>
              {action}
            </div>
          )}
        </Card>
      </main>
    </div>
  )
}

export default SetupStep
