import { ListIcon, XIcon } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import wordmark from '@/shared/brand/havn-wordmark.svg'
import IconButton from '@/shared/components/IconButton.tsx'
import { links } from '@/shared/lib/links.ts'
import { cn } from '@/shared/lib/utils.ts'
import Button from '@/shared/components/Button.tsx'

export type SitePageName = 'home' | 'pitch' | 'about' | 'contribute' | 'use'

const pages: SitePageName[] = ['home', 'pitch', 'contribute', 'use']

const focusRing = 'focus-ring rounded-focus focus-visible:ring-offset-4 focus-visible:ring-offset-background'

function SiteHeader({ current }: { current: SitePageName }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const menuId = useId()

  return (
    <header className="site-header grid grid-cols-[1fr_auto] items-center gap-x-6 px-3 pt-3 pb-4 md:grid-cols-[1fr_auto_1fr] md:px-4 md:pb-6">
      <a href={links.home} className={cn('justify-self-start', focusRing)}>
        <img src={wordmark} alt="Havn" className="h-6 w-auto md:h-7" />
      </a>

      <nav
        id={menuId}
        aria-label={t('common.mainNavigation')}
        className={cn(
          'order-last col-span-2 flex-col gap-1 pt-4 md:order-none md:col-span-1 md:flex md:flex-row md:gap-8 md:pt-0',
          open ? 'flex' : 'hidden',
        )}
      >
        {pages.map((page) => (
          <a
            key={page}
            href={links[page]}
            aria-current={page === current ? 'page' : undefined}
            className={cn(
              'py-3 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-foreground md:py-0',
              focusRing,
            )}
          >
            {t(`landing.header.${page}`)}
          </a>
        ))}
      </nav>

      <div className="flex items-center gap-2 justify-self-end">
        <IconButton
          icon={open ? XIcon : ListIcon}
          label={open ? t('landing.header.closeMenu') : t('landing.header.openMenu')}
          variant="ghost"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen(!open)}
          className="md:hidden"
        />
        <Button href={links.signIn} variant="soft" size="sm">
          {t('common.signIn')}
        </Button>
      </div>
    </header>
  )
}

export default SiteHeader
