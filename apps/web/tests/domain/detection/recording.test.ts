import type { Confirmation, Frame, FrameSize, Preset } from '@havn/sfh-detector'
import { describe, expect, it } from 'vitest'
import { CaseRecorder } from '@/domain/detection/recording'
import repetitionsConfirmed from '../../../../../packages/sfh-detector/spec/conformance/synthetic/repetitions-confirmed.json?raw'
import standardConfirmed from '../../../../../packages/sfh-detector/spec/conformance/synthetic/standard-confirmed.json?raw'

interface SyntheticCase {
  preset: Preset
  frame_size: FrameSize
  frames: Frame[]
  expected: Confirmation[]
}

const CASES: Record<string, string> = {
  'standard-confirmed': standardConfirmed,
  'repetitions-confirmed': repetitionsConfirmed,
}

function loadCase(name: string): SyntheticCase {
  return JSON.parse(CASES[name]!) as SyntheticCase
}

function record(source: SyntheticCase, shiftMs: number): CaseRecorder {
  const recorder = new CaseRecorder(source.preset, source.frame_size, true)
  for (const frame of source.frames) recorder.add({ ...frame, t_ms: frame.t_ms + shiftMs })
  return recorder
}

describe('CaseRecorder', () => {
  it('starts time at 0 and fills expected with what the engine confirms', () => {
    const source = loadCase('standard-confirmed')
    const recorded = record(source, 123_456).toCase(new Date('2026-12-21T14:05:09Z'))

    expect(recorded.frames.map((f) => f.t_ms)).toEqual(source.frames.map((f) => f.t_ms))
    expect(recorded.expected.map(({ t_ms, track_id }) => ({ t_ms, track_id }))).toEqual(
      source.expected.map(({ t_ms, track_id }) => ({ t_ms, track_id })),
    )
  })

  it('writes a case the schema accepts', () => {
    const source = loadCase('repetitions-confirmed')
    const recorded = record(source, 0).toCase(new Date('2026-12-21T14:05:09Z'))

    expect(recorded.name).toBe('recorded-repetitions-20261221-140509')
    expect(recorded.name).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
    expect(recorded.source).toBe('recorded')
    expect(recorded.mirrored).toBe(true)
    expect(recorded.frame_size).toEqual(source.frame_size)
  })

  it('rounds landmarks to six decimals and keeps world landmarks and handedness', () => {
    const recorder = new CaseRecorder('standard', { width: 640, height: 480 }, false)
    const point = [0.123456789, 0.5, -0.0000001] as const
    recorder.add({
      t_ms: 10,
      hands: [
        {
          landmarks: Array(21).fill(point),
          world_landmarks: Array(21).fill(point),
          handedness: { label: 'Left', score: 0.987654321 },
        },
      ],
    })

    const [hand] = recorder.toCase(new Date()).frames[0]!.hands
    expect(hand!.landmarks[0]).toEqual([0.123457, 0.5, -0])
    expect(hand!.world_landmarks?.[0]).toEqual([0.123457, 0.5, -0])
    expect(hand!.handedness).toEqual({ label: 'Left', score: 0.987654 })
  })

  it('reports how much it recorded', () => {
    const recorder = record(loadCase('standard-confirmed'), 500)
    expect(recorder.frameCount).toBeGreaterThan(0)
    expect(recorder.durationMs).toBe(loadCase('standard-confirmed').frames.at(-1)!.t_ms)
  })
})
