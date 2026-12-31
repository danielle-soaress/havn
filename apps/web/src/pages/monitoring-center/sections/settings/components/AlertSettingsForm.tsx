import { useId, useState } from 'react'
import { flushSync } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { rules } from '@/domain/rules.ts'
import { findLimitErrors, saveAlertSettings } from '@/domain/settings/settings-service.ts'
import type { AlertLimit, AlertLimits, AlertSettings } from '@/domain/settings/settings.ts'
import { NumberField } from '@/shared/components/Field.tsx'
import OptionCard from '@/shared/components/OptionCard.tsx'
import { useSettingsDraft } from '../../../hooks/useSettingsDraft.ts'
import SettingsCard from './SettingsCard.tsx'
import SettingsForm from './SettingsForm.tsx'

type LimitUnit = 'minutes' | 'hours' | 'snapshots' | 'days'

const PRESETS = ['standard', 'repetitions'] as const

const GROUPS: { group: 'handling' | 'sending' | 'snapshots'; limits: [AlertLimit, LimitUnit][] }[] = [
  {
    group: 'handling',
    limits: [
      ['alertRepeatMinutes', 'minutes'],
      ['alertEscalateMinutes', 'minutes'],
      ['alertResolveMinutes', 'minutes'],
      ['operatorOfflineMinutes', 'minutes'],
    ],
  },
  {
    group: 'sending',
    limits: [
      ['lateAlertMinutes', 'minutes'],
      ['retryWindowHours', 'hours'],
    ],
  },
  {
    group: 'snapshots',
    limits: [
      ['extraSnapshotsMax', 'snapshots'],
      ['retentionDays', 'days'],
    ],
  },
]

type LimitTexts = Record<AlertLimit, string>
type AlertSettingsDraft = Omit<AlertSettings, 'limits'> & { limits: LimitTexts }

function mapLimits<From, To>(limits: Record<AlertLimit, From>, convert: (value: From) => To): Record<AlertLimit, To> {
  return Object.fromEntries(
    Object.entries<From>(limits).map(([limit, value]) => [limit, convert(value)]),
  ) as Record<AlertLimit, To>
}

const toNumbers = (texts: LimitTexts): AlertLimits =>
  mapLimits(texts, (text) => (text === '' ? Number.NaN : Number(text)))

const toDraft = (settings: AlertSettings): AlertSettingsDraft => ({
  ...settings,
  limits: mapLimits(settings.limits, String),
})

function AlertSettingsForm({
  initial,
  hidden,
  onLimitsSaved,
}: {
  initial: AlertSettings
  hidden: boolean
  onLimitsSaved: (limits: AlertLimits) => void
}) {
  const { t } = useTranslation()
  const presetName = useId()
  const [showErrors, setShowErrors] = useState(false)
  const { draft, status, change, discard, submit } = useSettingsDraft(toDraft(initial), async (edited) => {
    const saved = await saveAlertSettings({ ...edited, limits: toNumbers(edited.limits) })
    onLimitsSaved(saved.limits)
    return toDraft(saved)
  })
  const errors = findLimitErrors(toNumbers(draft.limits))

  const trySubmit = (form: HTMLFormElement) => {
    const hasErrors = Object.keys(errors).length > 0
    flushSync(() => setShowErrors(hasErrors))
    if (hasErrors) form.querySelector<HTMLElement>('[aria-invalid]')?.focus()
    else void submit()
  }

  const errorText = (limit: AlertLimit, unit: LimitUnit) => {
    const error = showErrors && errors[limit]
    if (!error) return undefined
    return error === 'outOfRange'
      ? t(`monitoringCenter.settings.alerts.outOfRange.${unit}`, rules.alertLimits[limit])
      : t(`monitoringCenter.settings.alerts.${error}`)
  }

  return (
    <SettingsForm
      hidden={hidden}
      status={status}
      noValidate
      onSubmit={trySubmit}
      onDiscard={() => {
        setShowErrors(false)
        discard()
      }}
    >
      <SettingsCard title={t('monitoringCenter.settings.alerts.preset')} titleBeside>
        <div
          role="radiogroup"
          aria-label={t('monitoringCenter.settings.alerts.preset')}
          className="grid gap-4 md:grid-cols-2"
        >
          {PRESETS.map((preset) => (
            <OptionCard
              key={preset}
              name={presetName}
              title={t(`monitoringCenter.settings.alerts.presets.${preset}.title`)}
              text={t(`monitoringCenter.settings.alerts.presets.${preset}.text`, rules.gesture)}
              checked={draft.confirmationPreset === preset}
              onSelect={() => change({ confirmationPreset: preset })}
            />
          ))}
        </div>
      </SettingsCard>
      {GROUPS.map(({ group, limits }) => (
        <SettingsCard key={group} title={t(`monitoringCenter.settings.alerts.groups.${group}`)} titleBeside>
          <div className="grid gap-5">
            {limits.map(([limit, unit]) => (
              <NumberField
                key={limit}
                label={t(`monitoringCenter.settings.alerts.limits.${limit}.label`)}
                description={t(`monitoringCenter.settings.alerts.limits.${limit}.description`)}
                unit={t(`monitoringCenter.settings.alerts.units.${unit}`)}
                error={errorText(limit, unit)}
                value={draft.limits[limit]}
                onChange={(value) => change({ limits: { ...draft.limits, [limit]: value } })}
              />
            ))}
          </div>
        </SettingsCard>
      ))}
    </SettingsForm>
  )
}

export default AlertSettingsForm
