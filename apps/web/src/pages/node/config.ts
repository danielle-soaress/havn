import type { Preset } from '@havn/sfh-detector'

export const DEFAULT_PRESET: Preset = 'standard'

export function wantsTestMode(search: string): boolean {
  return new URLSearchParams(search).has('teste')
}
