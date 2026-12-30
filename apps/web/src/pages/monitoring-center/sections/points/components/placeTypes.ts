import { BusIcon, HouseLineIcon, StorefrontIcon, type Icon } from '@phosphor-icons/react'
import type { LocationType } from '@/domain/points/points.ts'

export const PLACE_TYPES: { type: LocationType; icon: Icon }[] = [
  { type: 'vehicle', icon: BusIcon },
  { type: 'fixed_site', icon: StorefrontIcon },
  { type: 'remote', icon: HouseLineIcon },
]
