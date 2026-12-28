import { InfoIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import type { DemoLimits } from '@/domain/settings/settings.ts'
import { links } from '@/shared/lib/links.ts'

function DemoNotice({ limits }: { limits: DemoLimits }) {
  const { t } = useTranslation()
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-x-6 gap-y-2 rounded-[1.25rem] bg-brand/14 px-5 py-3.5 text-sm leading-normal text-brand-light">
      <p className="flex min-w-0 flex-1 basis-64 items-start gap-3">
        <InfoIcon aria-hidden className="size-5 shrink-0" />
        {t('monitoringCenter.settings.demo', { ...limits })}
      </p>
      <a
        href={links.organizationSignUp}
        className="rounded-sm font-semibold underline underline-offset-3 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        {t('common.signUpOrganization')}
      </a>
    </div>
  )
}

export default DemoNotice
