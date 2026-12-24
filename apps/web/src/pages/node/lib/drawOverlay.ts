import type { Confirmation, Hand } from '@havn/sfh-detector'

export type OverlayColors = { hand: string; mark: string }

export const HAND_BONES: readonly (readonly [number, number])[] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [0, 17], [17, 18], [18, 19], [19, 20],
]

export function drawOverlay(
  canvas: HTMLCanvasElement | null,
  video: HTMLVideoElement,
  hands: Hand[],
  marks: Confirmation[],
  colors: OverlayColors,
) {
  const ctx = canvas?.getContext('2d')
  if (!canvas || !ctx) return

  canvas.width = video.videoWidth
  canvas.height = video.videoHeight
  const { width, height } = canvas

  for (const { landmarks } of hands) {
    ctx.globalAlpha = 0.7
    ctx.strokeStyle = colors.hand
    ctx.lineWidth = 2
    for (const [a, b] of HAND_BONES) {
      const from = landmarks[a]
      const to = landmarks[b]
      if (!from || !to) continue
      ctx.beginPath()
      ctx.moveTo(from[0] * width, from[1] * height)
      ctx.lineTo(to[0] * width, to[1] * height)
      ctx.stroke()
    }

    ctx.globalAlpha = 1
    ctx.fillStyle = colors.hand
    for (const [x, y] of landmarks) {
      ctx.beginPath()
      ctx.arc(x * width, y * height, 4, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  ctx.strokeStyle = colors.mark
  ctx.lineWidth = 4
  for (const { hand_box: box } of marks) {
    ctx.strokeRect(box.x * width, box.y * height, box.w * width, box.h * height)
  }
}
