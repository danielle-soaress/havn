import { WarningCircleIcon } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { loadMemberships } from '@/domain/memberships/memberships-service.ts'
import type { Membership } from '@/domain/memberships/memberships.ts'
import { loadSettings } from '@/domain/settings/settings-service.ts'
import type { AlertLimits, SettingsData } from '@/domain/settings/settings.ts'
import Notice from '@/shared/components/Notice.tsx'
import PageHeader from '@/shared/components/PageHeader.tsx'
import TextLink from '@/shared/components/TextLink.tsx'
import { useHash } from '../../hooks/useHash.ts'
import { settingsTabFromHash } from '../../navigation.ts'
import AlertSettingsForm from './components/AlertSettingsForm.tsx'
import DemoNotice from './components/DemoNotice.tsx'
import OperatorsPanel from './components/OperatorsPanel.tsx'
import OrganizationForm from './components/OrganizationForm.tsx'
import SettingsTabs from './components/SettingsTabs.tsx'

type LoadedData = { settings: SettingsData; memberships: Membership[] }
type SettingsSectionProps = { userId: string; onLimitsSaved: (limits: AlertLimits) => void }

async function loadData(): Promise<LoadedData | 'failed'> {
  try {
    const [settings, memberships] = await Promise.all([loadSettings(), loadMemberships()])
    return { settings, memberships }
  } catch {
    return 'failed'
  }
}

function SettingsSection(props: SettingsSectionProps) {
  const { t } = useTranslation()
  const [data, setData] = useState<LoadedData | 'failed' | null>(null)

  const load = async () => {
    setData(null)
    setData(await loadData())
  }

  useEffect(() => {
    let current = true
    void loadData().then((loaded) => {
      if (current) setData(loaded)
    })
    return () => {
      current = false
    }
  }, [])

  return (
    <>
      <PageHeader title={t('monitoringCenter.sections.settings.title')} />
      {data === 'failed' ? (
        <div role="alert">
          <Notice
            icon={WarningCircleIcon}
            tone="warning"
            action={
              <TextLink onClick={() => void load()} underline>
                {t('monitoringCenter.loadFailed.retry')}
              </TextLink>
            }
          >
            {t('monitoringCenter.settings.loadFailed')}
          </Notice>
        </div>
      ) : (
        data && <LoadedSettings {...data} {...props} />
      )}
    </>
  )
}

function LoadedSettings({ settings, memberships, userId, onLimitsSaved }: LoadedData & SettingsSectionProps) {
  const tab = settingsTabFromHash(useHash())

  return (
    <>
      {settings.isDemo && <DemoNotice />}
      <div className="flex min-h-0 flex-1 flex-col gap-6">
        <SettingsTabs current={tab} />
        <OrganizationForm initial={settings.organization} hidden={tab !== 'organization'} />
        <AlertSettingsForm initial={settings.alerts} hidden={tab !== 'alerts'} onLimitsSaved={onLimitsSaved} />
        <OperatorsPanel initial={memberships} userId={userId} hidden={tab !== 'operators'} />
      </div>
    </>
  )
}

export default SettingsSection
