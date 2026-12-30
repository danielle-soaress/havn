import { useId, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { hasAddress, isNameTaken, unitTree } from '@/domain/points/points-service.ts'
import type { Location, NewLocation, Unit } from '@/domain/points/points.ts'
import Button from '@/shared/components/Button.tsx'
import { DialogActions } from '@/shared/components/Dialog.tsx'
import { SelectField, TextField } from '@/shared/components/Field.tsx'
import OptionCard from '@/shared/components/OptionCard.tsx'
import { MAX_NAME_LENGTH } from '@/domain/accounts/accounts-service.ts'
import { PLACE_TYPES } from './placeTypes.ts'

function PlaceStep({
  place,
  units,
  locations,
  onChange,
  onContinue,
  onCancel,
}: {
  place: NewLocation
  units: Unit[]
  locations: Location[]
  onChange: (place: NewLocation) => void
  onContinue: () => void
  onCancel: () => void
}) {
  const { t } = useTranslation()
  const groupName = useId()
  const [taken, setTaken] = useState(false)

  const change = (changed: Partial<NewLocation>) => {
    setTaken(false)
    onChange({ ...place, ...changed })
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (isNameTaken(place.name, locations.filter(({ unitId }) => unitId === place.unitId))) return setTaken(true)
    onContinue()
  }

  return (
    <form onSubmit={submit} className="flex min-h-90 flex-col gap-6">
      <fieldset>
        <legend className="sr-only">{t('monitoringCenter.points.add.placeQuestion')}</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {PLACE_TYPES.map(({ type, icon }) => (
            <OptionCard
              key={type}
              name={groupName}
              icon={icon}
              title={t(`monitoringCenter.points.add.types.${type}.title`)}
              checked={place.type === type}
              onSelect={() => change({ type })}
            />
          ))}
        </div>
      </fieldset>
      <TextField
        label={t(`monitoringCenter.points.add.types.${place.type}.name`)}
        hint={t(`monitoringCenter.points.add.types.${place.type}.hint`)}
        placeholder={t(`monitoringCenter.points.add.types.${place.type}.placeholder`)}
        error={taken ? t('monitoringCenter.points.add.locationTaken') : undefined}
        autoComplete="off"
        autoFocus
        required
        pattern=".*\S.*"
        maxLength={MAX_NAME_LENGTH}
        value={place.name}
        onChange={(event) => change({ name: event.target.value })}
      />
      {hasAddress(place.type) && (
        <TextField
          label={t('monitoringCenter.points.add.address')}
          hint={t('monitoringCenter.points.add.addressHint')}
          autoComplete="off"
          required
          pattern=".*\S.*"
          value={place.address}
          onChange={(event) => change({ address: event.target.value })}
        />
      )}
      {units.length > 0 && (
        <SelectField
          label={t('monitoringCenter.points.add.unit')}
          value={place.unitId ?? ''}
          onChange={(event) => change({ unitId: event.target.value || null })}
        >
          <option value="">{t('monitoringCenter.points.add.noUnit')}</option>
          {unitTree(units).map(({ id, name, depth }) => (
            <option key={id} value={id}>
              {'\u2003'.repeat(depth) + name}
            </option>
          ))}
        </SelectField>
      )}
      <div className="mt-auto">
        <DialogActions
          back={
            <Button variant="ghost" size="sm" onClick={onCancel}>
              {t('common.cancel')}
            </Button>
          }
        >
          <Button type="submit" size="sm">
            {t('monitoringCenter.points.add.continue')}
          </Button>
        </DialogActions>
      </div>
    </form>
  )
}

export default PlaceStep
