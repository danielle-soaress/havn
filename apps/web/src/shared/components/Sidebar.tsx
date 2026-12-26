import { SignOutIcon, type Icon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import symbol from '@/shared/brand/havn-symbol.svg'
import wordmark from '@/shared/brand/havn-wordmark.svg'
import { cn } from '@/shared/lib/utils.ts'

export type SidebarItem = {
  href: string
  label: string
  icon: Icon
  current?: boolean
  badge?: { count: number; label: string }
}

const focusRing = 'outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring'

function Sidebar({
  items,
  userName,
  signOutHref,
}: {
  items: SidebarItem[]
  userName: string
  signOutHref: string
}) {
  const { t } = useTranslation()
  return (
    <aside className="sticky top-0 flex h-dvh w-18 shrink-0 flex-col items-center gap-10 overflow-y-auto bg-sidebar px-3 pt-10 pb-8 md:w-58 md:items-stretch md:px-4">
      <img src={wordmark} alt="Havn" className="ml-3 hidden h-7 w-auto self-start md:block" />
      <img src={symbol} alt="Havn" className="h-7 w-auto md:hidden" />

      <nav aria-label={t('common.mainNavigation')} className="flex flex-col gap-2">
        {items.map(({ href, label, icon: ItemIcon, current, badge }) => (
          <a
            key={href}
            href={href}
            aria-current={current ? 'page' : undefined}
            className={cn(
              'relative flex h-12 w-12 items-center justify-center gap-3 rounded-full text-sm font-semibold transition-colors md:w-auto md:justify-start md:pr-2.5 md:pl-4',
              focusRing,
              current
                ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                : 'text-muted-foreground hover:text-sidebar-foreground',
            )}
          >
            <ItemIcon aria-hidden className="size-5.5 shrink-0" />
            <span className="sr-only md:not-sr-only">{label}</span>
            {badge && badge.count > 0 && (
              <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-destructive px-1.5 text-xs font-semibold text-sidebar md:static md:ml-auto md:h-6.5 md:min-w-6.5 md:px-2">
                {badge.count}
                <span className="sr-only"> {badge.label}</span>
              </span>
            )}
          </a>
        ))}
      </nav>

      <div className="mt-auto flex flex-col items-center gap-3 md:flex-row md:pl-2">
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full bg-sidebar-primary text-sm font-semibold text-sidebar-primary-foreground"
        >
          {userName.charAt(0).toUpperCase()}
        </span>
        <span className="sr-only min-w-0 flex-1 truncate text-sm font-semibold text-sidebar-foreground md:not-sr-only md:truncate">
          {userName}
        </span>
        <a
          href={signOutHref}
          aria-label={t('common.signOut')}
          title={t('common.signOut')}
          className={cn(
            'grid size-10 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:text-sidebar-foreground',
            focusRing,
          )}
        >
          <SignOutIcon aria-hidden className="size-5" />
        </a>
      </div>
    </aside>
  )
}

export default Sidebar
