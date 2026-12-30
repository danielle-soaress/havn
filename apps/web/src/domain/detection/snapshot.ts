import { deviceTime } from '@/shared/lib/clock.ts'

const MAX_WIDTH = 1280
const JPEG_QUALITY = 0.8

export interface CapturedSnapshot {
  image: Blob
  hash: string
  capturedAt: number
}

export async function captureSnapshot(video: HTMLVideoElement, canvas: HTMLCanvasElement): Promise<CapturedSnapshot | null> {
  const capturedAt = deviceTime()
  if (video.videoWidth === 0) return null
  const scale = Math.min(1, MAX_WIDTH / video.videoWidth)
  canvas.width = Math.round(video.videoWidth * scale)
  canvas.height = Math.round(video.videoHeight * scale)
  canvas.getContext('2d')?.drawImage(video, 0, 0, canvas.width, canvas.height)

  const image = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY))
  return image && { image, hash: await sha256(image), capturedAt }
}

async function sha256(image: Blob): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', await image.arrayBuffer())
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}
