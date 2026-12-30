import type { SavedPoint } from './device.ts'

const SAVED_POINTS = 'havn.node.points'

export function savedPoints(): SavedPoint[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(SAVED_POINTS) ?? '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

export function savePoint(point: SavedPoint) {
  const others = savedPoints()
  const position = others.findIndex(({ id }) => id === point.id)
  const points = position < 0 ? [...others, point] : others.with(position, point)
  localStorage.setItem(SAVED_POINTS, JSON.stringify(points))
}

export function forgetPoint(pointId: string) {
  localStorage.setItem(SAVED_POINTS, JSON.stringify(savedPoints().filter(({ id }) => id !== pointId)))
}

export function reserveForThisWindow(pointId: string): Promise<boolean> {
  return new Promise((resolve) => {
    void navigator.locks.request(`havn-point-${pointId}`, { ifAvailable: true }, (lock) => {
      resolve(lock !== null)
      return lock ? new Promise<void>(() => {}) : undefined
    })
  })
}
