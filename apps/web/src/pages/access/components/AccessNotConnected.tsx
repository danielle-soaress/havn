import { PlugsIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import IconCircle from '@/shared/components/IconCircle.tsx'
import { links } from '@/shared/lib/links.ts'
import Button from '@/shared/components/Button.tsx'

function AccessNotConnected({ title }: { title: string }) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col items-start gap-8">
      <div>
        <IconCircle icon={PlugsIcon} tone="brand" size="xl" className="mb-4" />
        <p className="font-semibold text-brand-light">{t('access.notConnected.label')}</p>
        <h1 className="mt-1 text-[2rem] leading-[1.15] font-bold">{title}</h1>
        <p className="mt-3 max-w-[48ch] text-base text-muted-foreground">{t('access.notConnected.text')}</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button href={links.home}>{t('access.backToHome')}</Button>
        <Button href={links.installation} variant="soft">
          {t('access.notConnected.howToConnect')}
        </Button>
      </div>
    </div>
  )
}

export default AccessNotConnected
