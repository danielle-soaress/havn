export type SampleArrival = 'alone' | 'during-another'

export function sampleArrival(search: string): SampleArrival | null {
  const value = new URLSearchParams(search).get('chegada')
  if (value === null) return null
  return value === 'durante' ? 'during-another' : 'alone'
}
