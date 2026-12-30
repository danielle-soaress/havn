import { BellIcon, CheckIcon, HeadsetIcon, HourglassIcon, PauseIcon, QuestionMarkIcon, VideoCameraIcon, XIcon, type Icon } from '@phosphor-icons/react'
import type { AlertStatus, PointStatus } from '@/domain/alerts/alerts.ts'
import IconCircle, { type IconCircleSize, type IconCircleTone } from '@/shared/components/IconCircle.tsx'

const looks: Record<PointStatus | AlertStatus, { icon?: Icon; tone: IconCircleTone }> = {
  new: { icon: BellIcon, tone: 'danger' },
  acknowledged: { icon: HeadsetIcon, tone: 'success' },
  pending_close: { icon: HourglassIcon, tone: 'pending' },
  ended: { icon: CheckIcon, tone: 'quiet' },
  dismissed: { icon: XIcon, tone: 'quiet' },
  online: { icon: VideoCameraIcon, tone: 'brand' },
  paused: { icon: PauseIcon, tone: 'neutral' },
  offline: { tone: 'dashed' },
  unknown: { icon: QuestionMarkIcon, tone: 'dashed' },
}

function StatusIcon({
  status,
  size,
  offlineFor,
}: {
  status: PointStatus | AlertStatus
  size?: IconCircleSize
  offlineFor?: string
}) {
  return (
    <IconCircle {...looks[status]} size={size}>
      {offlineFor}
    </IconCircle>
  )
}

export default StatusIcon
