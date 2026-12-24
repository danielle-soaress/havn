import type { Confirmation, Hand, Landmark } from '@havn/sfh-detector'
import { describe, expect, it } from 'vitest'
import { drawOverlay, HAND_BONES } from '@/pages/node/lib/drawOverlay'

function fakeCanvas() {
  const calls: { op: string; args: number[] }[] = []
  const record =
    (op: string) =>
    (...args: number[]) =>
      calls.push({ op, args })
  const ctx = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 0,
    beginPath: () => {},
    fill: () => {},
    stroke: () => {},
    arc: record('arc'),
    moveTo: record('moveTo'),
    lineTo: record('lineTo'),
    strokeRect: record('strokeRect'),
  }
  const canvas = { width: 0, height: 0, getContext: () => ctx }
  return { canvas: canvas as unknown as HTMLCanvasElement, calls }
}

const colors = { hand: 'lilac', mark: 'red' }
const video = { videoWidth: 1280, videoHeight: 720 } as HTMLVideoElement

describe('drawOverlay', () => {
  it('sizes the canvas to the video and draws landmarks in pixels', () => {
    const { canvas, calls } = fakeCanvas()
    const hands: Hand[] = [{ landmarks: [[0.5, 0.25, 0]] }]

    drawOverlay(canvas, video, hands, [], colors)

    expect(canvas.width).toBe(1280)
    expect(canvas.height).toBe(720)
    expect(calls).toEqual([{ op: 'arc', args: [640, 180, 4, 0, Math.PI * 2] }])
  })

  it('draws every bone of a full hand', () => {
    const { canvas, calls } = fakeCanvas()
    const landmarks: Landmark[] = Array.from({ length: 21 }, (_, i) => [i / 20, 0.5, 0])

    drawOverlay(canvas, video, [{ landmarks }], [], colors)

    const [a, b] = HAND_BONES[0]!
    expect(calls.filter((c) => c.op === 'lineTo')).toHaveLength(HAND_BONES.length)
    expect(calls.slice(0, 2)).toEqual([
      { op: 'moveTo', args: [(a / 20) * 1280, 360] },
      { op: 'lineTo', args: [(b / 20) * 1280, 360] },
    ])
    expect(calls.filter((c) => c.op === 'arc')).toHaveLength(21)
  })

  it('outlines each confirmed hand box', () => {
    const { canvas, calls } = fakeCanvas()
    const marks = [{ hand_box: { x: 0.1, y: 0.2, w: 0.25, h: 0.5 } }] as Confirmation[]

    drawOverlay(canvas, video, [], marks, colors)

    expect(calls).toEqual([{ op: 'strokeRect', args: [128, 144, 320, 360] }])
  })

  it('does nothing without a canvas', () => {
    expect(() => drawOverlay(null, video, [], [], colors)).not.toThrow()
  })
})
