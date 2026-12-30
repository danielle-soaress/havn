import { useEffect, useEffectEvent, useState } from 'react'
import { stayConnected, type PointAccess } from '@/domain/device/device-service.ts'
import type { SavedPoint } from '@/domain/device/device.ts'
import { deliverUnsentSignals } from '@/domain/signals/signals-service.ts'

export function useConnection(
  point: SavedPoint,
  { onChange, onDisconnected }: { onChange: (point: SavedPoint) => void; onDisconnected: () => void },
): boolean {
  const [connected, setConnected] = useState(true)
  const change = useEffectEvent(onChange)
  const disconnect = useEffectEvent((access: PointAccess | null) => {
    onDisconnected()
    return deliverUnsentSignals(access)
  })
  const start = useEffectEvent(() => stayConnected(point, { connection: setConnected, change, disconnect }))

  useEffect(() => start(), [])

  return connected
}
