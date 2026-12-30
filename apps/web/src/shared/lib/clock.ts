let offsetMs = 0

export function adjustClock(serverTime: Date, askedAt: number) {
  offsetMs = serverTime.getTime() - (askedAt + Date.now()) / 2
}

export function toServerTime(deviceTime: number): Date {
  return new Date(deviceTime + offsetMs)
}

export function currentTime(): Date {
  return toServerTime(Date.now())
}
