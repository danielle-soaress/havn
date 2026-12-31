import { useTranslation } from 'react-i18next'
import { rules } from '@/domain/rules.ts'
import { saveOrganization } from '@/domain/settings/settings-service.ts'
import type { DisplayLabel, DisplayLabels, SettingsData } from '@/domain/settings/settings.ts'
import { SelectField, TextField } from '@/shared/components/Field.tsx'
import { BRAZIL_TIME_ZONES } from '@/shared/config/time-zones.ts'
import { useSettingsDraft } from '../../../hooks/useSettingsDraft.ts'
import DisplayLabelsPreview from './DisplayLabelsPreview.tsx'
import SettingsCard from './SettingsCard.tsx'
import SettingsForm from './SettingsForm.tsx'

const LABELS: DisplayLabel[] = ['firstUnit', 'secondUnit', 'vehicle', 'fixedSite', 'remote']
const NOT_BLANK = '.*\\S.*'

function OrganizationForm({ initial, hidden }: { initial: SettingsData['organization']; hidden: boolean }) {
  const { t } = useTranslation()
  const usualLabels = Object.fromEntries(
    LABELS.map((label) => [label, t(`monitoringCenter.settings.organization.usualLabels.${label}`)]),
  ) as DisplayLabels
  const { draft, status, change, discard, submit } = useSettingsDraft(
    { ...initial, displayLabels: { ...usualLabels, ...initial.displayLabels } },
    saveOrganization,
  )

  return (
    <SettingsForm hidden={hidden} status={status} onSubmit={() => void submit()} onDiscard={discard}>
      <SettingsCard title={t('monitoringCenter.settings.organization.title')}>
        <div className="grid gap-4 md:grid-cols-2">
          <TextField
            label={t('monitoringCenter.settings.organization.name')}
            autoComplete="organization"
            required
            pattern={NOT_BLANK}
            maxLength={rules.signUp.maxNameLength}
            value={draft.name}
            onChange={(event) => change({ name: event.target.value })}
          />
          <SelectField
            label={t('monitoringCenter.settings.organization.timeZone')}
            value={draft.timeZone}
            onChange={(event) => change({ timeZone: event.target.value })}
          >
            {BRAZIL_TIME_ZONES.map((id) => (
              <option key={id} value={id}>
                {t(`common.timeZones.${id}`)}
              </option>
            ))}
          </SelectField>
        </div>
      </SettingsCard>
      <SettingsCard title={t('monitoringCenter.settings.organization.labelsTitle')}>
        <div className="grid items-start gap-7 xl:grid-cols-[minmax(0,1fr)_21.25rem]">
          <div className="grid gap-4 md:grid-cols-2">
            {LABELS.map((label) => (
              <TextField
                key={label}
                label={t(`monitoringCenter.settings.organization.labels.${label}`)}
                autoComplete="off"
                required
                pattern={NOT_BLANK}
                maxLength={24}
                value={draft.displayLabels[label]}
                onChange={(event) =>
                  change({ displayLabels: { ...draft.displayLabels, [label]: event.target.value } })
                }
              />
            ))}
          </div>
          <DisplayLabelsPreview organizationName={draft.name} labels={draft.displayLabels} />
        </div>
      </SettingsCard>
    </SettingsForm>
  )
}

export default OrganizationForm
