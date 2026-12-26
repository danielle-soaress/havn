import { mockPoints } from './points-mock.ts'
import type { PointsData } from './points.ts'

export async function loadPoints(): Promise<PointsData> {
  return mockPoints
}
