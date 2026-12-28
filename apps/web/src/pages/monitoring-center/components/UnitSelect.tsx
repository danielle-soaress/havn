import { BuildingsIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import { countOnline, locationsInUnit, pointsInLocations, unitTree } from '@/domain/points/points-service.ts'
import type { Location, Point, Unit } from '@/domain/points/points.ts'
import SelectFilter from '@/shared/components/filters/SelectFilter.tsx'

const ALL = 'all'

function UnitSelect({
  units,
  locations,
  points,
  value,
  align,
  onChange,
}: {
  units: Unit[]
  locations: Location[]
  points: Point[]
  value: string | null
  align?: 'start' | 'end'
  onChange: (unitId: string | null) => void
}) {
  const { t } = useTranslation()

  const onlineIn = (id: string | null) => {
    const some = pointsInLocations(points, locationsInUnit(locations, units, id))
    return t('monitoringCenter.onlineOfTotal', { online: countOnline(some), total: some.length })
  }
  const options = [
    { value: ALL, label: t('monitoringCenter.points.allUnits'), detail: onlineIn(null) },
    ...unitTree(units).map((unit) => ({
      value: unit.id,
      label: unit.name,
      detail: onlineIn(unit.id),
      depth: unit.depth,
    })),
  ]

  return (
    <SelectFilter
      label={t('monitoringCenter.points.unit')}
      icon={BuildingsIcon}
      options={options}
      value={value ?? ALL}
      align={align}
      onChange={(next) => onChange(next === ALL ? null : next)}
    />
  )
}

export default UnitSelect
