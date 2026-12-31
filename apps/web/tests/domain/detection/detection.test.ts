import { HandLandmarker } from '@mediapipe/tasks-vision'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createDetector, runDetection } from '@/domain/detection/detection'

vi.mock('@mediapipe/tasks-vision', () => ({ HandLandmarker: { createFromOptions: vi.fn() } }))

const page = Object.assign(new EventTarget(), { visibilityState: 'visible' })
const video = { videoWidth: 1280, videoHeight: 720, currentTime: 0 }
const detectForVideo = vi.fn()
const on = { frame: vi.fn(), pace: vi.fn(), stopped: vi.fn() }
let nextFrame: (() => void) | undefined
let stop: () => void

const show = (visibilityState: string) => {
  page.visibilityState = visibilityState
  page.dispatchEvent(new Event('visibilitychange'))
}

function film(seconds: number, gaps: number[]) {
  const end = performance.now() + seconds * 1000
  for (let index = 0; performance.now() < end; index += 1) {
    vi.advanceTimersByTime(gaps[index % gaps.length])
    video.currentTime += 1
    nextFrame?.()
  }
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.resetAllMocks()
  detectForVideo.mockReturnValue({ landmarks: [], worldLandmarks: [], handedness: [] })
  page.visibilityState = 'visible'
  vi.stubGlobal('document', page)
  vi.stubGlobal('requestAnimationFrame', (frame: () => void) => {
    nextFrame = frame
    return 1
  })
  vi.stubGlobal('cancelAnimationFrame', () => (nextFrame = undefined))
})
afterEach(() => {
  stop()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('runDetection', () => {
  beforeEach(() => {
    stop = runDetection(video as HTMLVideoElement, { detectForVideo } as unknown as HandLandmarker, 'standard', on)
  })

  it('says that it sees enough only after a whole signal would have fit', () => {
    expect(on.pace).toHaveBeenLastCalledWith('starting')
    film(1.5, [100])
    expect(on.pace).toHaveBeenLastCalledWith('starting')
    film(1.5, [100])
    expect(on.pace).toHaveBeenLastCalledWith('enough')
  })

  it.each([
    ['fewer than 5 frames per second', [250]],
    ['a freeze every second', [...Array(9).fill(100), 400]],
  ])('says that the device is too slow with %s', (_, gaps) => {
    film(9, gaps)
    expect(on.pace).toHaveBeenLastCalledWith('starting')
    film(3, gaps)
    expect(on.pace).toHaveBeenLastCalledWith('too-slow')
    film(5, [100])
    expect(on.pace).toHaveBeenLastCalledWith('enough')
  })

  it('tolerates a freeze once in a while', () => {
    film(30, [...Array(60).fill(100), 400])
    expect(on.pace).toHaveBeenLastCalledWith('enough')
    expect(on.pace).not.toHaveBeenCalledWith('too-slow')
  })

  it('notices when the frames stop coming', () => {
    film(5, [100])
    vi.advanceTimersByTime(12_000)
    expect(on.pace).toHaveBeenLastCalledWith('too-slow')
  })

  it('starts over when the page is hidden and shown again', () => {
    film(5, [100])
    show('hidden')
    expect(on.pace).toHaveBeenLastCalledWith('starting')
    vi.advanceTimersByTime(60_000)
    show('visible')
    expect(on.pace).toHaveBeenLastCalledWith('starting')
    expect(on.pace).not.toHaveBeenCalledWith('too-slow')
    film(5, [100])
    expect(on.pace).toHaveBeenLastCalledWith('enough')
  })

  it('survives a frame that fails, and stops when the detector does not work any more', () => {
    detectForVideo.mockImplementationOnce(() => {
      throw new Error('one bad frame')
    })
    film(1, [100])
    expect(on.frame).toHaveBeenCalledTimes(9)
    expect(on.stopped).not.toHaveBeenCalled()

    detectForVideo.mockImplementation(() => {
      throw new Error('context lost')
    })
    film(5, [100])
    expect(on.stopped).toHaveBeenCalledExactlyOnceWith(new Error('context lost'))
    expect(nextFrame).toBeUndefined()
  })
})

describe('createDetector', () => {
  const load = vi.mocked(HandLandmarker.createFromOptions)
  const landmarker = { detectForVideo, close: vi.fn() } as unknown as HandLandmarker
  const events = { ...on, ready: vi.fn() }
  const watch = () => {
    const detector = createDetector()
    stop = detector.watch(video as HTMLVideoElement, 'standard', events)
    return detector
  }

  it('loads again 10 s after it could not load, until it works', async () => {
    load.mockRejectedValue(new TypeError('Failed to fetch'))
    watch()
    await vi.advanceTimersByTimeAsync(0)
    expect(on.stopped).toHaveBeenCalledOnce()
    await vi.advanceTimersByTimeAsync(10_000)
    expect(on.stopped).toHaveBeenCalledTimes(2)

    load.mockResolvedValue(landmarker)
    expect(events.ready).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(10_000)
    expect(events.ready).toHaveBeenCalledOnce()
    film(1, [100])
    expect(on.frame).toHaveBeenCalled()
  })

  it('loads a new detector when the one in use stops working', async () => {
    load.mockResolvedValue(landmarker)
    watch()
    await vi.advanceTimersByTimeAsync(0)
    detectForVideo.mockImplementation(() => {
      throw new Error('context lost')
    })
    film(2, [100])
    expect(on.stopped).toHaveBeenCalledOnce()
    expect(landmarker.close).toHaveBeenCalledOnce()

    detectForVideo.mockReturnValue({ landmarks: [], worldLandmarks: [], handedness: [] })
    await vi.advanceTimersByTimeAsync(10_000)
    expect(events.ready).toHaveBeenCalledTimes(2)
    film(1, [100])
    expect(on.frame).toHaveBeenCalled()
  })

  it('does not load again after the camera page stops watching', async () => {
    load.mockRejectedValue(new TypeError('Failed to fetch'))
    watch()
    await vi.advanceTimersByTimeAsync(0)
    const tries = load.mock.calls.length
    stop()
    await vi.advanceTimersByTimeAsync(60_000)
    expect(load).toHaveBeenCalledTimes(tries)
  })

  it('keeps the same detector when only the camera changes', async () => {
    load.mockResolvedValue(landmarker)
    const detector = watch()
    await vi.advanceTimersByTimeAsync(0)
    stop()
    stop = detector.watch(video as HTMLVideoElement, 'repetitions', events)
    await vi.advanceTimersByTimeAsync(0)
    expect(load).toHaveBeenCalledOnce()
    expect(events.ready).toHaveBeenCalledTimes(2)
  })
})
