import type { Confirmation, Hand } from '@havn/sfh-detector'
import { describe, expect, it } from 'vitest'
import { drawOverlay } from '@/pages/node/lib/drawOverlay'

function fakeCanvas() {
  const calls: { op: string; args: number[] }[] = []
  const ctx = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 0,
    beginPath: () => {},
    fill: () => {},
    arc: (...args: number[]) => calls.push({ op: 'arc', args }),
    strokeRect: (...args: number[]) => calls.push({ op: 'strokeRect', args }),
  }
  const canvas = { width: 0, height: 0, getContext: () => ctx }
  return { canvas: canvas as unknown as HTMLCanvasElement, calls }
}

const video = { videoWidth: 1280, videoHeight: 720 } as HTMLVideoElement

describe('drawOverlay', () => {
  it('sizes the canvas to the video and draws landmarks in pixels', () => {
    const { canvas, calls } = fakeCanvas()
    const hands: Hand[] = [{ landmarks: [[0.5, 0.25, 0]] }]

    drawOverlay(canvas, video, hands, [])

    expect(canvas.width).toBe(1280)
    expect(canvas.height).toBe(720)
    expect(calls).toEqual([{ op: 'arc', args: [640, 180, 4, 0, Math.PI * 2] }])
  })

  it('outlines each confirmed hand box', () => {
    const { canvas, calls } = fakeCanvas()
    const marks = [{ hand_box: { x: 0.1, y: 0.2, w: 0.25, h: 0.5 } }] as Confirmation[]

    drawOverlay(canvas, video, [], marks)

    expect(calls).toEqual([{ op: 'strokeRect', args: [128, 144, 320, 360] }])
  })

  it('does nothing without a canvas', () => {
    expect(() => drawOverlay(null, video, [], [])).not.toThrow()
  })
})
