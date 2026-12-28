import type { SampleOptions, SampleScene } from '@/domain/alerts/alerts.ts'

const MAX_PACE = 60

const scenes: Record<string, SampleScene> = {
  durante: 'during-another',
  varios: 'many',
  assumido: 'taken-first',
  'outra-unidade': 'other-unit',
}

export function sampleOptions(search: string): SampleOptions {
  const params = new URLSearchParams(search)
  const arrival = params.get('chegada')
  const pace = Number(params.get('ritmo'))
  return {
    scene: arrival === null ? null : (scenes[arrival] ?? 'alone'),
    pace: pace >= 1 && pace <= MAX_PACE ? pace : 1,
  }
}

export function sampleDemo(search: string): boolean {
  return new URLSearchParams(search).get('conta') === 'demonstracao'
}
