import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { loadMemberships } from '@/domain/memberships/memberships-service.ts'
import type { Membership } from '@/domain/memberships/memberships.ts'
import { loadSettings } from '@/domain/settings/settings-service.ts'
import type { SettingsData } from '@/domain/settings/settings.ts'
import PageHeader from '@/shared/components/PageHeader.tsx'
import { sampleDemo } from '../../config.ts'
import { useHash } from '../../hooks/useHash.ts'
import { settingsTabFromHash } from '../../navigation.ts'
import AlertSettingsForm from './components/AlertSettingsForm.tsx'
import DemoNotice from './components/DemoNotice.tsx'
import OperatorsPanel from './components/OperatorsPanel.tsx'
import OrganizationForm from './components/OrganizationForm.tsx'
import SettingsTabs from './components/SettingsTabs.tsx'

type LoadedData = { settings: SettingsData; memberships: Membership[] }

async function loadData(): Promise<LoadedData> {
  const [settings, memberships] = await Promise.all([loadSettings(), loadMemberships()])
  return { settings, memberships }
}

function SettingsSection({ userId }: { userId: string }) {
  const { t } = useTranslation()
  const [data, setData] = useState<LoadedData | null>(null)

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
      {data && <LoadedSettings {...data} userId={userId} />}
    </>
  )
}

function LoadedSettings({ settings, memberships, userId }: LoadedData & { userId: string }) {
  const tab = settingsTabFromHash(useHash())
  const [simulatingDemo] = useState(
    () => import.meta.env.VITE_APP_ENV !== 'prod' && sampleDemo(window.location.search),
  )

  return (
    <>
      {(settings.isDemo || simulatingDemo) && <DemoNotice limits={settings.demoLimits} />}
      <div className="flex min-h-0 flex-1 flex-col gap-6">
        <SettingsTabs current={tab} />
        <OrganizationForm initial={settings.organization} hidden={tab !== 'organization'} />
        <AlertSettingsForm initial={settings.alerts} hidden={tab !== 'alerts'} />
        <OperatorsPanel initial={memberships} userId={userId} hidden={tab !== 'operators'} />
      </div>
    </>
  )
}

export default SettingsSection
