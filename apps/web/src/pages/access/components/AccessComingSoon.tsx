import { ClockIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import IconCircle from '@/shared/components/IconCircle.tsx'
import { GITHUB_URL, links } from '@/shared/lib/links.ts'
import Button from '@/shared/components/Button.tsx'

function AccessComingSoon({ title, text }: { title: string; text: string }) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col items-start gap-8">
      <div>
        <IconCircle icon={ClockIcon} tone="brand" size="xl" className="mb-4" />
        <p className="font-semibold text-brand-light">{t('common.comingSoon')}</p>
        <h1 className="mt-1 text-[2rem] leading-[1.15] font-bold">{title}</h1>
        <p className="mt-3 max-w-[48ch] text-base text-muted-foreground">{text}</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button href={links.home}>{t('access.backToHome')}</Button>
        <Button href={GITHUB_URL} variant="soft">
          {t('access.followOnGitHub')}
        </Button>
      </div>
    </div>
  )
}

export default AccessComingSoon
