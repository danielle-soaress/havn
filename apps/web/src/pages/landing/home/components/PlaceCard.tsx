import { BellIcon, HeadsetIcon, VideoCameraIcon, type Icon } from '@phosphor-icons/react'
import Card from '@/shared/components/Card.tsx'
import IconCircle, { type IconCircleTone } from '@/shared/components/IconCircle.tsx'
import { cn } from '@/shared/lib/utils.ts'
import type { CameraStatus, Place } from '../lib/places.ts'

const looks: Record<CameraStatus, { icon: Icon; tone: IconCircleTone }> = {
  online: { icon: VideoCameraIcon, tone: 'brand' },
  new: { icon: BellIcon, tone: 'danger' },
  acknowledged: { icon: HeadsetIcon, tone: 'success' },
}

function PlaceCard({ place: { name, unit, cameras }, className }: { place: Place; className?: string }) {
  return (
    <Card level="tile" flush className={cn('flex shrink-0 flex-col gap-3 px-4 py-3.5', className)}>
      <p className="flex items-baseline gap-2 text-sm leading-5 font-bold whitespace-nowrap">
        {name}
        <span className="text-xs font-medium text-muted-foreground">{unit}</span>
      </p>
      <div className="flex gap-1">
        {cameras.map(({ name: camera, status = 'online' }) => (
          <span key={camera} className="flex w-28 min-w-0 flex-col items-center gap-1.5 text-center">
            <IconCircle
              {...looks[status]}
              size="md"
              className={cn('relative transition-colors duration-400', status === 'new' && 'calling-camera')}
            />
            <span className="line-clamp-2 max-w-full text-xs leading-4 font-semibold text-balance">{camera}</span>
          </span>
        ))}
      </div>
    </Card>
  )
}

export default PlaceCard
