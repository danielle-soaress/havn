import { Engine, gestureRules, type Confirmation, type Hand, type Preset, type TrackTrace } from '@havn/sfh-detector'
import { landmarkerOptions, toHands, type Delegate } from '@havn/sfh-detector/mediapipe'
import { HandLandmarker, type WasmFileset } from '@mediapipe/tasks-vision'
import wasmBinaryPath from '@mediapipe/tasks-vision/vision_wasm_internal.wasm?url'
import wasmLoaderPath from '@mediapipe/tasks-vision/vision_wasm_internal.js?url'
import { watchPace, type DetectionPace } from './detection-pace.ts'

// Served with the site from the installed package, so the WASM always matches its JS.
const fileset: WasmFileset = { wasmLoaderPath, wasmBinaryPath }

const FAILURES_BEFORE_STOPPING = 10

export interface FrameResult {
  t_ms: number
  hands: Hand[]
  confirmations: Confirmation[]
  trace: readonly TrackTrace[]
}

export interface DetectionEvents {
  frame: (result: FrameResult) => void
  pace: (pace: DetectionPace) => void
  stopped: (error: unknown) => void
}

export async function loadHandLandmarker(): Promise<HandLandmarker> {
  const create = (delegate: Delegate) => HandLandmarker.createFromOptions(fileset, landmarkerOptions(delegate))
  try {
    return await create('GPU')
  } catch {
    return create('CPU')
  }
}

export function runDetection(
  video: HTMLVideoElement,
  landmarker: HandLandmarker,
  preset: Preset,
  on: DetectionEvents,
): () => void {
  const engine = new Engine(gestureRules, preset, { width: video.videoWidth, height: video.videoHeight })
  let lastT = -1
  let lastVideoTime = -1
  let frameRequest = 0
  let failuresInARow = 0

  const pace = watchPace(on.pace)
  const stop = () => {
    cancelAnimationFrame(frameRequest)
    pace.stop()
  }

  const findHands = (t: number): Hand[] | null => {
    try {
      const hands = toHands(landmarker.detectForVideo(video, t))
      failuresInARow = 0
      return hands
    } catch (error) {
      failuresInARow += 1
      if (failuresInARow === FAILURES_BEFORE_STOPPING) {
        stop()
        on.stopped(error)
      }
      return null
    }
  }

  const tick = () => {
    frameRequest = requestAnimationFrame(tick)
    if (video.currentTime === lastVideoTime) return
    lastVideoTime = video.currentTime

    const t = Math.max(Math.round(performance.now()), lastT + 1)
    lastT = t

    const hands = findHands(t)
    if (!hands) return
    const confirmations = engine.push({ t_ms: t, hands })
    pace.sawFrame(t)
    on.frame({ t_ms: t, hands, confirmations, trace: engine.trace() })
  }

  frameRequest = requestAnimationFrame(tick)
  return stop
}
