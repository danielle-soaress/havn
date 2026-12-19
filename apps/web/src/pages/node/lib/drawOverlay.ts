import type { Confirmation, Hand } from '@havn/sfh-detector'

export function drawOverlay(
  canvas: HTMLCanvasElement | null,
  video: HTMLVideoElement,
  hands: Hand[],
  marks: Confirmation[],
) {
  const ctx = canvas?.getContext('2d')
  if (!canvas || !ctx) return

  canvas.width = video.videoWidth
  canvas.height = video.videoHeight
  const { width, height } = canvas

  ctx.fillStyle = '#bb98ff'
  for (const hand of hands) {
    for (const [x, y] of hand.landmarks) {
      ctx.beginPath()
      ctx.arc(x * width, y * height, 4, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  ctx.strokeStyle = '#ff5c7a'
  ctx.lineWidth = 4
  for (const { hand_box: box } of marks) {
    ctx.strokeRect(box.x * width, box.y * height, box.w * width, box.h * height)
  }
}
