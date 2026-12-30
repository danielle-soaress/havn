import { useEffect, useEffectEvent, useState } from 'react'
import { stayConnected } from '@/domain/device/device-service.ts'
import type { SavedPoint } from '@/domain/device/device.ts'
import { discardUnsentSignals } from '@/domain/signals/signals-service.ts'

export function useConnection(
  point: SavedPoint,
  { onChange, onDisconnected }: { onChange: (point: SavedPoint) => void; onDisconnected: () => void },
): boolean {
  const [connected, setConnected] = useState(true)
  const change = useEffectEvent(onChange)
  const disconnect = useEffectEvent(() => {
    discardUnsentSignals()
    onDisconnected()
  })
  const start = useEffectEvent(() => stayConnected(point, { connection: setConnected, change, disconnect }))

  useEffect(() => start(), [])

  return connected
}
