import type { SampleScene } from '@/domain/alerts/alerts.ts'

const scenes: Record<string, SampleScene> = { durante: 'during-another', varios: 'many' }

export function sampleScene(search: string): SampleScene | null {
  const value = new URLSearchParams(search).get('chegada')
  return value === null ? null : (scenes[value] ?? 'alone')
}
