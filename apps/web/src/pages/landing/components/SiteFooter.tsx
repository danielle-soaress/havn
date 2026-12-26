import { useTranslation } from 'react-i18next'
import appIcon from '@/shared/brand/havn-app-icon.svg'
import { GITHUB_URL, links } from '@/shared/lib/links.ts'
import SiteContainer from './SiteContainer.tsx'

const items = [
  { href: GITHUB_URL, name: 'github' },
  { href: links.contribute, name: 'contribute' },
  { href: links.about, name: 'about' },
] as const

function SiteFooter() {
  const { t } = useTranslation()
  return (
    <SiteContainer className="pt-6 pb-12 md:pt-8">
      <footer className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 text-sm font-semibold text-muted-foreground">
        <div className="flex items-center gap-3">
          <img src={appIcon} alt="" className="size-8 rounded-lg" />
          <p className="leading-snug text-balance">{t('landing.footer.license')}</p>
        </div>
        <nav aria-label={t('landing.footer.label')} className="flex items-center gap-6">
          {items.map(({ href, name }) => (
            <a
              key={name}
              href={href}
              className="rounded-sm transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              {t(`landing.footer.${name}`)}
            </a>
          ))}
        </nav>
      </footer>
    </SiteContainer>
  )
}

export default SiteFooter
