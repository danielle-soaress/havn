import type { Position } from './signals.ts'

const MAX_AGE_MS = 2 * 60_000

export function followPosition(): { last: () => Position | null; stop: () => void } {
  let found: { position: Position; at: number } | null = null
  const watch = navigator.geolocation?.watchPosition(
    ({ coords, timestamp }) => {
      found = {
        position: { latitude: coords.latitude, longitude: coords.longitude, accuracyMeters: coords.accuracy },
        at: timestamp,
      }
    },
    () => {},
    { enableHighAccuracy: true, maximumAge: 10_000 },
  )
  return {
    last: () => (found && Date.now() - found.at < MAX_AGE_MS ? found.position : null),
    stop: () => {
      if (watch !== undefined) navigator.geolocation.clearWatch(watch)
    },
  }
}
