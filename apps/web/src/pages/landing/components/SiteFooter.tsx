import { useTranslation } from 'react-i18next'
import appIcon from '@/shared/brand/havn-app-icon.svg'
import TextLink from '@/shared/components/TextLink.tsx'
import { GITHUB_URL, links } from '@/shared/lib/links.ts'
import SiteContainer from './SiteContainer.tsx'

const items = [
  { href: GITHUB_URL, name: 'github' },
  { href: links.contribute, name: 'contribute' },
  { href: links.pitch, name: 'pitch' },
] as const

function SiteFooter() {
  const { t } = useTranslation()
  return (
    <SiteContainer className="pt-6 pb-12 md:pt-8">
      <footer className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 text-sm font-semibold text-muted-foreground">
        <img src={appIcon} alt="Havn" className="size-8 rounded-focus" />
        <nav aria-label={t('landing.footer.label')} className="flex items-center gap-6">
          {items.map(({ href, name }) => (
            <TextLink key={name} href={href}>
              {t(`landing.footer.${name}`)}
            </TextLink>
          ))}
        </nav>
      </footer>
    </SiteContainer>
  )
}

export default SiteFooter
