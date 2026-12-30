import type { HandBox, Preset } from '@havn/sfh-detector'

export interface Position {
  latitude: number
  longitude: number
  accuracyMeters: number
}

export interface Signal {
  id: string
  detectedAt: number
  handBox: HandBox
  preset: Preset
  rulesVersion: string
  position: Position | null
}
