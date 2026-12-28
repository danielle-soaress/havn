import { InfoIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import type { DemoLimits } from '@/domain/settings/settings.ts'
import Notice from '@/shared/components/Notice.tsx'
import TextLink from '@/shared/components/TextLink.tsx'
import { links } from '@/shared/lib/links.ts'

function DemoNotice({ limits }: { limits: DemoLimits }) {
  const { t } = useTranslation()
  return (
    <Notice
      icon={InfoIcon}
      tone="brand"
      action={
        <TextLink href={links.organizationSignUp} tone="brand" underline>
          {t('common.signUpOrganization')}
        </TextLink>
      }
    >
      {t('monitoringCenter.settings.demo', { ...limits })}
    </Notice>
  )
}

export default DemoNotice
