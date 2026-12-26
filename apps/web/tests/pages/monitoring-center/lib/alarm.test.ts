import { describe, expect, it } from 'vitest'
import { alarmCycle, CYCLE_SECONDS } from '@/pages/monitoring-center/lib/alarm'

describe('alarmCycle', () => {
  const sampleRate = 8000
  const samples = alarmCycle(sampleRate)
  const peak = (from: number, to: number) =>
    Math.max(...samples.slice(from * sampleRate, to * sampleRate).map(Math.abs))

  it('beeps and then pauses before repeating', () => {
    expect(samples).toHaveLength(CYCLE_SECONDS * sampleRate)
    expect(peak(0, 0.7)).toBeGreaterThan(0.5)
    expect(peak(0.75, CYCLE_SECONDS)).toBe(0)
  })

  it('never distorts', () => {
    expect(peak(0, CYCLE_SECONDS)).toBeLessThanOrEqual(1)
  })
})
