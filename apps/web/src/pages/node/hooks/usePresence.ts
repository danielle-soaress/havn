import { useEffect, useEffectEvent, useRef } from 'react'
import { joinPresence } from '@/domain/device/device-service.ts'
import type { WatchState } from '@/domain/device/device.ts'

export function usePresence(pointId: string, active: boolean, detecting: boolean) {
  const presenceRef = useRef<ReturnType<typeof joinPresence> | null>(null)
  const state: WatchState = detecting ? 'watching' : 'paused'
  const join = useEffectEvent(() => joinPresence(pointId, state))

  useEffect(() => {
    if (!active) return
    const presence = join()
    presenceRef.current = presence
    return () => {
      presenceRef.current = null
      presence.leave()
    }
  }, [pointId, active])

  useEffect(() => presenceRef.current?.update(state), [state])
}
