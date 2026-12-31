import { CheckIcon, PlusIcon, VideoCameraIcon, WarningCircleIcon } from '@phosphor-icons/react'
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { MAX_NAME_LENGTH } from '@/domain/accounts/accounts-service.ts'
import { cameraNameFor, isNameTaken } from '@/domain/points/points-service.ts'
import type { AddPointsFailure, NewLocation } from '@/domain/points/points.ts'
import Button from '@/shared/components/Button.tsx'
import Card from '@/shared/components/Card.tsx'
import { DialogActions } from '@/shared/components/Dialog.tsx'
import { TextField } from '@/shared/components/Field.tsx'
import IconCircle from '@/shared/components/IconCircle.tsx'
import Notice from '@/shared/components/Notice.tsx'
import { cn } from '@/shared/lib/utils.ts'

const SUGGESTIONS = ['front', 'rear', 'middle'] as const

const named = (names: string[]) => names.map((name) => ({ name }))

function CamerasStep({
  place,
  existingNames,
  names: chosenNames,
  onChange,
  onSave,
  onBack,
  onCancel,
}: {
  place: Pick<NewLocation, 'name' | 'type'>
  existingNames: string[]
  names: string[]
  onChange: (names: string[]) => void
  onSave: (names: string[]) => Promise<AddPointsFailure | null>
  onBack?: () => void
  onCancel: () => void
}) {
  const { t } = useTranslation()
  const [otherName, setOtherName] = useState('')
  const [taken, setTaken] = useState(false)
  const [saving, setSaving] = useState(false)
  const [failure, setFailure] = useState<AddPointsFailure | null>(null)

  const allSuggestions = SUGGESTIONS.map((key) => ({
    label: t(`monitoringCenter.points.add.suggestions.${place.type}.${key}.label`),
    name: t(`monitoringCenter.points.add.suggestions.${place.type}.${key}.name`),
  }))
  const cameraName = (name: string) => cameraNameFor(name, allSuggestions)
  const names = [...new Set(chosenNames.map(cameraName))]
  const camerasInPlace = named(existingNames.map(cameraName))
  const suggestions = allSuggestions.filter(({ name }) => !isNameTaken(name, camerasInPlace))
  const typed = names.filter((name) => !isNameTaken(name, suggestions)).map((name) => ({ label: name, name }))

  const change = (changed: string[]) => {
    setFailure(null)
    onChange(changed)
  }

  const toggle = (name: string) => change(names.includes(name) ? names.filter((other) => other !== name) : [...names, name])

  function addOtherName(): string[] | null {
    const name = cameraName(otherName)
    if (!name) return names
    if (isNameTaken(name, [...camerasInPlace, ...named(names)])) {
      setTaken(true)
      return null
    }
    const next = [...names, name]
    setOtherName('')
    change(next)
    return next
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    const chosen = addOtherName()
    if (!chosen || chosen.length === 0) return
    setSaving(true)
    setFailure(await onSave(chosen))
    setSaving(false)
  }

  return (
    <form onSubmit={submit} className="flex min-h-90 flex-col gap-6">
      <Card level="tile" className="flex min-h-39 flex-col gap-3">
        <h3 className="truncate text-base leading-snug font-bold">{place.name}</h3>
        {existingNames.length + names.length > 0 ? (
          <ul className="flex flex-wrap gap-x-4 gap-y-3 wrap-anywhere">
            {[...existingNames, ...names].map((name) => (
              <li
                key={name}
                className={cn(
                  'flex w-22 flex-col items-center gap-2 text-center text-sm leading-4.5 font-semibold text-balance',
                  existingNames.includes(name) && 'text-muted-foreground',
                )}
              >
                <IconCircle icon={VideoCameraIcon} tone={existingNames.includes(name) ? 'quiet' : 'brand'} size="lg" />
                {name}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">{t('monitoringCenter.points.add.whereCamerasHint')}</p>
        )}
      </Card>
      <fieldset>
        <legend className="mb-2.5 text-sm font-semibold">{t('monitoringCenter.points.add.whereCameras')}</legend>
        <div className="flex flex-wrap gap-2">
          {[...suggestions, ...typed].map(({ label, name }) => {
            const chosen = names.includes(name)
            return (
              <Button
                key={name}
                size="sm"
                variant="soft"
                icon={chosen ? CheckIcon : PlusIcon}
                aria-pressed={chosen}
                onClick={() => toggle(name)}
                className="aria-pressed:bg-brand-deep"
              >
                {label}
              </Button>
            )
          })}
        </div>
      </fieldset>
      <div className="flex min-h-27.5 items-start gap-2 sm:min-h-23.5">
        <div className="min-w-0 flex-1">
          <TextField
            label={t('monitoringCenter.points.add.otherName')}
            placeholder={t('monitoringCenter.points.add.otherNamePlaceholder')}
            error={taken ? t('monitoringCenter.points.add.cameraTaken') : undefined}
            autoComplete="off"
            maxLength={MAX_NAME_LENGTH}
            value={otherName}
            onChange={(event) => {
              setTaken(false)
              setOtherName(event.target.value)
            }}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' || !otherName.trim()) return
              event.preventDefault()
              addOtherName()
            }}
          />
        </div>
        <Button variant="soft" size="sm" onClick={addOtherName} className="mt-7">
          {t('monitoringCenter.points.add.addName')}
        </Button>
      </div>
      <div role="alert" className="mt-auto min-h-23 sm:min-h-13">
        {failure && (
          <Notice icon={WarningCircleIcon} tone="danger">
            {t(`monitoringCenter.points.add.failures.${failure}`)}
          </Notice>
        )}
      </div>
      <DialogActions
        back={
          <Button variant="ghost" size="sm" onClick={onBack ?? onCancel}>
            {t(onBack ? 'common.back' : 'common.cancel')}
          </Button>
        }
      >
        <Button type="submit" size="sm" disabled={saving || (names.length === 0 && !otherName.trim())}>
          {t(saving ? 'monitoringCenter.points.add.saving' : 'monitoringCenter.points.add.save')}
        </Button>
      </DialogActions>
    </form>
  )
}

export default CamerasStep
