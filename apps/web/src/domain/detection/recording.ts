import { gestureRules, runEngine, type Confirmation, type Frame, type FrameSize, type Hand, type Landmark, type Preset } from '@havn/sfh-detector'

export interface RecordedCase {
  $schema: string
  name: string
  description: string
  source: 'recorded'
  preset: Preset
  frame_size: FrameSize
  mirrored: boolean
  frames: Frame[]
  expected: Confirmation[]
}

const DECIMALS = 6

export class CaseRecorder {
  readonly #preset: Preset
  readonly #frameSize: FrameSize
  readonly #mirrored: boolean
  readonly #frames: Frame[] = []

  constructor(preset: Preset, frameSize: FrameSize, mirrored: boolean) {
    this.#preset = preset
    this.#frameSize = { width: frameSize.width, height: frameSize.height }
    this.#mirrored = mirrored
  }

  add(frame: Frame) {
    this.#frames.push(frame)
  }

  get frameCount(): number {
    return this.#frames.length
  }

  get durationMs(): number {
    const first = this.#frames[0]
    const last = this.#frames.at(-1)
    return first && last ? last.t_ms - first.t_ms : 0
  }

  toCase(recordedAt: Date): RecordedCase {
    const t0 = this.#frames[0]?.t_ms ?? 0
    const frames = this.#frames.map((frame) => ({
      t_ms: frame.t_ms - t0,
      hands: frame.hands.map(roundHand),
    }))
    const stamp = recordedAt.toISOString().slice(0, 19).replace(/[-:]/g, '').replace('T', '-')

    return {
      $schema: '../../conformance-case.schema.json',
      name: `recorded-${this.#preset}-${stamp}`,
      description: `Recorded in the web node's test mode (rules ${gestureRules.version}). Describe what the hand does and check "expected" against it.`,
      source: 'recorded',
      preset: this.#preset,
      frame_size: this.#frameSize,
      mirrored: this.#mirrored,
      frames,
      expected: runEngine(gestureRules, this.#preset, this.#frameSize, frames),
    }
  }
}

function roundHand(hand: Hand): Hand {
  return {
    landmarks: hand.landmarks.map(roundPoint),
    ...(hand.world_landmarks && { world_landmarks: hand.world_landmarks.map(roundPoint) }),
    ...(hand.handedness && { handedness: { label: hand.handedness.label, score: round(hand.handedness.score) } }),
  }
}

function roundPoint([x, y, z]: Landmark): Landmark {
  return [round(x), round(y), round(z)]
}

function round(value: number): number {
  return Number(value.toFixed(DECIMALS))
}
