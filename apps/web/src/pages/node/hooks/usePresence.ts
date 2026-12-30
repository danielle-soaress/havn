import { useEffect } from 'react'
import { joinPresence } from '@/domain/device/device-service.ts'
import type { WatchState } from '@/domain/device/device.ts'

const currentState = (): WatchState => (document.visibilityState === 'hidden' ? 'paused' : 'watching')

export function usePresence(pointId: string, active: boolean) {
  useEffect(() => {
    if (!active) return
    const presence = joinPresence(pointId, currentState())
    const update = () => presence.update(currentState())
    document.addEventListener('visibilitychange', update)
    return () => {
      document.removeEventListener('visibilitychange', update)
      presence.leave()
    }
  }, [pointId, active])
}
