import { Engine, gestureRules, type Confirmation, type Hand, type Preset, type TrackTrace } from '@havn/sfh-detector'
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision'

const WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0/wasm'
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'

export async function loadHandLandmarker(): Promise<HandLandmarker> {
  const fileset = await FilesetResolver.forVisionTasks(WASM_URL)
  const options = gestureRules.mediapipe
  return HandLandmarker.createFromOptions(fileset, {
    baseOptions: { modelAssetPath: MODEL_URL, delegate: 'GPU' },
    runningMode: 'VIDEO',
    numHands: options.num_hands,
    minHandDetectionConfidence: options.min_hand_detection_confidence,
    minHandPresenceConfidence: options.min_hand_presence_confidence,
    minTrackingConfidence: options.min_tracking_confidence,
  })
}

export async function openCamera(video: HTMLVideoElement): Promise<MediaStream> {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { width: 1280, height: 720, facingMode: 'user' },
    audio: false,
  })
  video.srcObject = stream
  try {
    await video.play()
  } catch (e) {
    stream.getTracks().forEach((track) => track.stop())
    video.srcObject = null
    throw e
  }
  return stream
}

export interface FrameResult {
  t_ms: number
  hands: Hand[]
  confirmations: Confirmation[]
  trace: readonly TrackTrace[]
}

export function runDetection(
  video: HTMLVideoElement,
  landmarker: HandLandmarker,
  preset: Preset,
  onFrame: (result: FrameResult) => void,
): () => void {
  const engine = new Engine(gestureRules, preset, { width: video.videoWidth, height: video.videoHeight })
  let lastT = -1
  let lastVideoTime = -1
  let frameRequest = 0

  const tick = () => {
    frameRequest = requestAnimationFrame(tick)
    if (video.currentTime === lastVideoTime) return
    lastVideoTime = video.currentTime

    const t = Math.max(Math.round(performance.now()), lastT + 1)
    lastT = t

    const result = landmarker.detectForVideo(video, t)
    const hands: Hand[] = result.landmarks.map((points) => ({
      landmarks: points.map((p) => [p.x, p.y, p.z] as const),
    }))
    const confirmations = engine.push({ t_ms: t, hands })
    onFrame({ t_ms: t, hands, confirmations, trace: engine.trace() })
  }

  frameRequest = requestAnimationFrame(tick)
  return () => cancelAnimationFrame(frameRequest)
}
