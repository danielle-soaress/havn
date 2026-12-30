import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { PointStatus } from '@/domain/alerts/alerts.ts'
import TextLink from '@/shared/components/TextLink.tsx'
import { cn } from '@/shared/lib/utils.ts'

function ConnectLink({ name, status, onConnect }: { name: string; status: PointStatus; onConnect: () => void }) {
  const { t } = useTranslation()
  const isUnknown = status === 'unknown'
  const isOffline = status === 'offline'
  const [wasOffline, setWasOffline] = useState(isOffline)
  if (!isUnknown && wasOffline !== isOffline) setWasOffline(isOffline)

  if (!wasOffline) return null

  return (
    <TextLink
      tone="brand"
      aria-label={t('monitoringCenter.points.connect.actionFor', { name })}
      onClick={onConnect}
      className={cn('px-1 text-xs', isUnknown && 'invisible')}
    >
      {t('monitoringCenter.points.connect.action')}
    </TextLink>
  )
}

export default ConnectLink
