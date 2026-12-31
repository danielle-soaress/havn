import { HandFistIcon } from '@phosphor-icons/react'
import { Trans, useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/utils.ts'

const lines = [
  { name: 'import' },
  { name: 'create', newBlock: true },
  { name: 'push' },
  { name: 'warn', newBlock: true },
] as const

const highlights = { word: <span className="text-brand" />, text: <span className="text-success" /> }

function DetectorCode() {
  const { t } = useTranslation()
  return (
    <>
      <div className="absolute top-0 right-px bottom-px left-0 bg-brand-light" />
      <div className="absolute top-8 -right-8 -bottom-8 left-6 rounded-card bg-brand-ground py-6 pr-10 pl-6 text-[0.8125rem] leading-relaxed font-semibold shadow-dialog md:top-14 md:left-12 md:py-7 md:pl-8 md:text-base">
        <p className="mb-4 text-xs text-muted-foreground md:text-sm">{t('landing.home.audience.developers.code.file')}</p>
        {lines.map(({ name, ...line }) => (
          <p key={name} className={cn('code-line pl-4 -indent-4', 'newBlock' in line && 'mt-3 md:mt-4')}>
            <Trans i18nKey={`landing.home.audience.developers.code.${name}`} components={highlights} />
          </p>
        ))}
      </div>
      <span className="recognized-signal absolute right-4 bottom-4 flex items-center gap-3 rounded-full bg-destructive py-2.5 pr-5 pl-2.5 text-sm font-bold text-brand-ground shadow-dialog md:right-10 md:bottom-8 md:text-base">
        <span className="grid size-9 place-items-center rounded-full bg-brand-ground text-destructive md:size-10">
          <HandFistIcon weight="fill" className="size-icon" />
        </span>
        {t('landing.home.audience.developers.code.recognized')}
      </span>
    </>
  )
}

export default DetectorCode
