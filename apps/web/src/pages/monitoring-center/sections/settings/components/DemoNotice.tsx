import { InfoIcon } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { loadDemoLimits } from '@/domain/demo/demo-service.ts'
import type { DemoLimits } from '@/domain/demo/demo.ts'
import Notice from '@/shared/components/Notice.tsx'
import TextLink from '@/shared/components/TextLink.tsx'
import { links } from '@/shared/lib/links.ts'

function DemoNotice() {
  const { t } = useTranslation()
  const [limits, setLimits] = useState<DemoLimits | null>(null)

  useEffect(() => {
    void loadDemoLimits().then(setLimits)
  }, [])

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
      {limits ? t('monitoringCenter.settings.demo', { ...limits }) : t('monitoringCenter.settings.demoWithoutLimits')}
    </Notice>
  )
}

export default DemoNotice
