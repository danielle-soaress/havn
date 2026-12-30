import type { HandBox, Preset } from '@havn/sfh-detector'
import { useEffect, useRef, type RefObject } from 'react'
import { captureSnapshot } from '@/domain/detection/snapshot.ts'
import type { SavedPoint } from '@/domain/device/device.ts'
import { followPosition } from '@/domain/signals/position.ts'
import { answerSnapshotRequests, watchForSignals, type SignalWatch } from '@/domain/signals/signals-service.ts'

export function useSignals(
  { id, inVehicle }: SavedPoint,
  videoRef: RefObject<HTMLVideoElement | null>,
  active: boolean,
): (handBox: HandBox, preset: Preset, rulesVersion: string) => void {
  const watchRef = useRef<SignalWatch | null>(null)
  const positionRef = useRef<ReturnType<typeof followPosition>['last'] | null>(null)

  useEffect(() => {
    if (!active || !inVehicle) return
    const { last, stop } = followPosition()
    positionRef.current = last
    return () => {
      positionRef.current = null
      stop()
    }
  }, [active, inVehicle])

  useEffect(() => {
    if (!active) return
    const canvas = document.createElement('canvas')
    const capture = async () => (videoRef.current ? captureSnapshot(videoRef.current, canvas) : null)
    const watch = watchForSignals(id, capture, () => positionRef.current?.() ?? null)
    const stopAnswering = answerSnapshotRequests(id, capture)
    watchRef.current = watch
    return () => {
      watchRef.current = null
      watch.stop()
      stopAnswering()
    }
  }, [active, id, videoRef])

  return (...signal) => watchRef.current?.confirm(...signal)
}
