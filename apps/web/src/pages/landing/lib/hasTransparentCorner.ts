const OPAQUE = 255

export function hasTransparentCorner(video: HTMLVideoElement): boolean {
  const canvas = document.createElement('canvas')
  canvas.width = 1
  canvas.height = 1
  const context = canvas.getContext('2d')
  if (!context) return false
  context.drawImage(video, 0, 0, 1, 1, 0, 0, 1, 1)
  const cornerOpacity = context.getImageData(0, 0, 1, 1).data[3]
  return cornerOpacity < OPAQUE / 2
}
