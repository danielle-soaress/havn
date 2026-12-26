export const CYCLE_SECONDS = 1.6
const BEEP_SECONDS = 0.18
const FADE_SECONDS = 0.01
const BEEP_FREQUENCIES = [880, 1175, 880, 1175]
const SINGLE_WARNING_CYCLES = 3
const PREVIEW_VOLUME = 0.35

export type AlarmMode = 'repeating' | 'brief'

export function alarmCycle(sampleRate: number): Float32Array<ArrayBuffer> {
  const samples = new Float32Array(Math.round(CYCLE_SECONDS * sampleRate))
  const beepLength = Math.round(BEEP_SECONDS * sampleRate)
  BEEP_FREQUENCIES.forEach((frequency, beep) => {
    for (let i = 0; i < beepLength; i++) {
      const seconds = i / sampleRate
      const phase = 2 * Math.PI * frequency * seconds
      const fade = Math.min(1, seconds / FADE_SECONDS, (BEEP_SECONDS - seconds) / FADE_SECONDS)
      samples[beep * beepLength + i] = (0.75 * Math.sin(phase) + 0.25 * Math.sin(3 * phase)) * Math.max(0, fade)
    }
  })
  return samples
}

function play(context: AudioContext, cycles: number | null, volume: number): () => void {
  const samples = alarmCycle(context.sampleRate)
  const buffer = context.createBuffer(1, samples.length, context.sampleRate)
  buffer.copyToChannel(samples, 0)
  const source = new AudioBufferSourceNode(context, { buffer, loop: true })
  source.connect(new GainNode(context, { gain: volume })).connect(context.destination)
  void context.resume()
  source.start()
  if (cycles !== null) source.stop(context.currentTime + cycles * CYCLE_SECONDS)
  return () => source.stop()
}

export function playAlarm(context: AudioContext, mode: AlarmMode): () => void {
  return play(context, mode === 'repeating' ? null : SINGLE_WARNING_CYCLES, 1)
}

export function previewAlarm(context: AudioContext) {
  play(context, 1, PREVIEW_VOLUME)
}
