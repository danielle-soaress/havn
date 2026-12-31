import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import wordmark from '@/shared/brand/havn-wordmark.svg'
import TextLink from '@/shared/components/TextLink.tsx'

function FirstAccessPage({
  title,
  text,
  notice,
  onSignOut,
  children,
}: {
  title: string
  text: string
  notice: ReactNode
  onSignOut: () => void
  children: ReactNode
}) {
  const { t } = useTranslation()

  return (
    <div className="flex min-h-dvh flex-col px-6 py-5 font-app md:px-12">
      <header className="flex h-8 items-center justify-between gap-4">
        <img src={wordmark} alt="Havn" className="h-8 w-auto" />
        {notice}
        <TextLink onClick={onSignOut} className="text-sm">
          {t('common.signOut')}
        </TextLink>
      </header>
      <main className="m-auto w-full max-w-110 py-10">
        <h1 className="text-[2rem] leading-tight font-bold tracking-[-0.01em]">{title}</h1>
        <p className="mt-2 text-base leading-normal text-pretty text-muted-foreground">{text}</p>
        {children}
      </main>
    </div>
  )
}

export default FirstAccessPage
