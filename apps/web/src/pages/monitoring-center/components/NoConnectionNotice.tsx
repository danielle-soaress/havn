import { WifiSlashIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import Notice from '@/shared/components/Notice.tsx'

function NoConnectionNotice() {
  const { t } = useTranslation()

  return (
    <div role="alert" className="right-4 bottom-4 shrink-0 rounded-tile bg-background max-[1440px]:fixed max-[1440px]:z-40 xl:right-16 xl:bottom-16">
      <Notice icon={WifiSlashIcon} tone="warning" className="h-12 py-0 leading-tight font-semibold">
        <span>
          {t('monitoringCenter.noConnection.title')}
          <span className="block font-medium">{t('monitoringCenter.noConnection.text')}</span>
        </span>
      </Notice>
    </div>
  )
}

export default NoConnectionNotice
