import { useTranslation } from 'react-i18next'
import wordmark from '@/shared/brand/havn-wordmark.svg'
import { cn } from '@/shared/lib/utils.ts'

type Page = 'home' | 'monitoring-center' | 'node'

const base = import.meta.env.BASE_URL

const links: { page: Page; href: string }[] = [
  { page: 'monitoring-center', href: `${base}monitoring-center.html` },
  { page: 'node', href: `${base}node.html` },
]

function Header({ current }: { current: Page }) {
  const { t } = useTranslation()
  return (
    <header className="sticky top-0 z-50 shrink-0 bg-background/80 backdrop-blur-md">
      <div className="mx-auto grid h-16 max-w-6xl grid-cols-[1fr_auto_1fr] items-center px-6">
        <a href={base} aria-current={current === 'home' ? 'page' : undefined} className="justify-self-start">
          <img src={wordmark} alt="Havn" className="h-6 w-auto" />
        </a>

        <nav className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <a
              key={link.page}
              href={link.href}
              aria-current={current === link.page ? 'page' : undefined}
              className={cn(
                'text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground',
                current === link.page && 'text-foreground',
              )}
            >
              {link.page === 'node' ? t('common.node') : t('common.monitoringCenter')}
            </a>
          ))}
        </nav>

        <a
          href={`${base}monitoring-center.html`}
          className="col-start-3 inline-flex h-10 items-center justify-self-end rounded-full bg-foreground px-5 text-sm font-semibold text-background transition-opacity hover:opacity-90"
        >
          {t('common.signIn')}
        </a>
      </div>
    </header>
  )
}

export default Header
