export interface Camera {
  deviceId: string
  label: string
}

export interface OpenedCamera {
  stream: MediaStream
  deviceId: string
  mirrored: boolean
}

export async function listCameras(): Promise<Camera[]> {
  const devices = await navigator.mediaDevices.enumerateDevices()
  return devices
    .filter((device) => device.kind === 'videoinput' && device.deviceId !== '')
    .map((device) => ({ deviceId: device.deviceId, label: device.label }))
}

export async function openCamera(
  video: HTMLVideoElement,
  deviceId?: string,
  { exact = false, isWanted = () => true }: { exact?: boolean; isWanted?: () => boolean } = {},
): Promise<OpenedCamera | null> {
  const stream = await getStream(deviceId, exact)
  if (!isWanted()) {
    stopStream(stream)
    return null
  }
  video.srcObject = stream
  try {
    await video.play()
  } catch (e) {
    stopStream(stream)
    if (video.srcObject === stream) video.srcObject = null
    throw e
  }

  const settings = stream.getVideoTracks()[0]?.getSettings() ?? {}
  return {
    stream,
    deviceId: settings.deviceId ?? deviceId ?? '',
    mirrored: settings.facingMode !== 'environment',
  }
}

export function stopStream(stream: MediaStream | null) {
  stream?.getTracks().forEach((track) => track.stop())
}

async function getStream(deviceId: string | undefined, exact: boolean): Promise<MediaStream> {
  const size = { width: { ideal: 1280 }, height: { ideal: 720 } }
  if (deviceId) {
    try {
      return await navigator.mediaDevices.getUserMedia({
        video: { ...size, deviceId: { exact: deviceId } },
        audio: false,
      })
    } catch (e) {
      if (exact || !(e instanceof DOMException) || (e.name !== 'OverconstrainedError' && e.name !== 'NotFoundError')) throw e
    }
  }
  return navigator.mediaDevices.getUserMedia({ video: { ...size, facingMode: 'user' }, audio: false })
}
