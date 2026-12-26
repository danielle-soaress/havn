import { ClockIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import { GITHUB_URL, links } from '@/shared/lib/links.ts'
import ActionButton from '@/shared/components/ActionButton.tsx'

function AccessComingSoon({ title, text }: { title: string; text: string }) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col items-start gap-8">
      <div>
        <span className="mb-4 grid size-14 place-items-center rounded-full bg-brand/15">
          <ClockIcon aria-hidden className="size-6.5 text-brand-light" />
        </span>
        <p className="font-semibold text-brand-light">{t('common.comingSoon')}</p>
        <h1 className="mt-1 text-[2rem] leading-[1.15] font-bold">{title}</h1>
        <p className="mt-3 max-w-[48ch] text-base text-muted-foreground">{text}</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <ActionButton href={links.home}>{t('access.backToHome')}</ActionButton>
        <ActionButton href={GITHUB_URL} variant="soft">
          {t('access.followOnGitHub')}
        </ActionButton>
      </div>
    </div>
  )
}

export default AccessComingSoon
