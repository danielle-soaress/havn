import { useTranslation } from 'react-i18next'
import type { LocationType } from '@/domain/points/points.ts'
import ActionCard from '@/shared/components/ActionCard.tsx'
import { PLACE_TYPES } from './placeTypes.ts'

function PlaceChoices({ onChoose }: { onChoose: (type: LocationType) => void }) {
  const { t } = useTranslation()
  return (
    <div className="my-auto flex flex-col gap-8 md:gap-12">
      <h1 className="text-center text-2xl leading-tight font-bold tracking-[-0.02em] text-balance md:text-[2.5rem]">
        {t('monitoringCenter.points.add.placeQuestion')}
      </h1>
      <ul className="grid gap-4 md:grid-cols-3">
        {PLACE_TYPES.map(({ type, icon }) => (
          <li key={type}>
            <ActionCard
              icon={icon}
              title={t(`monitoringCenter.points.add.types.${type}.title`)}
              text={t(`monitoringCenter.points.add.types.${type}.text`)}
              onClick={() => onChoose(type)}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}

export default PlaceChoices
