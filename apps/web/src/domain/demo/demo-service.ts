import * as demoRepository from './demo-repository.ts'
import type { DemoLimits } from './demo.ts'

export async function loadDemoLimits(): Promise<DemoLimits | null> {
  try {
    return await demoRepository.loadDemoLimits()
  } catch {
    return null
  }
}
