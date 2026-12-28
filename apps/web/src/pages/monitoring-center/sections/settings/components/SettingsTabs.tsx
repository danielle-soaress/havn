import { useTranslation } from 'react-i18next'
import { SETTINGS_TABS, settingsHash, type SettingsTab } from '../../../navigation.ts'

function SettingsTabs({ current }: { current: SettingsTab }) {
  const { t } = useTranslation()
  return (
    <nav
      aria-label={t('monitoringCenter.settings.navigation')}
      className="no-scrollbar flex shrink-0 gap-6 overflow-x-auto md:gap-8"
    >
      {SETTINGS_TABS.map((tab) => (
        <a
          key={tab}
          href={settingsHash(tab)}
          aria-current={tab === current ? 'page' : undefined}
          className="flex h-12 shrink-0 items-center rounded-t-sm border-b-3 border-transparent pt-0.75 text-base font-semibold text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-[current]:border-brand aria-[current]:text-foreground"
        >
          {t(`monitoringCenter.settings.tabs.${tab}`)}
        </a>
      ))}
    </nav>
  )
}

export default SettingsTabs
