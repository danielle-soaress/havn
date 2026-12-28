import { ShieldCheckIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import Notice from '@/shared/components/Notice.tsx'

function SecurityCheck() {
  const { t } = useTranslation()
  return <Notice icon={ShieldCheckIcon}>{t('access.securityCheck')}</Notice>
}

export default SecurityCheck
