const CLOCK_CHANGE_MS = 5_000

export function deviceTime(): number {
  return performance.timeOrigin + performance.now()
}

const clockDifference = () => Date.now() - deviceTime()

let offsetMs = 0
let differenceWhenAdjusted = clockDifference()

export function adjustClock(serverTime: Date, askedAt: number) {
  offsetMs = serverTime.getTime() - (askedAt + deviceTime()) / 2
  differenceWhenAdjusted = clockDifference()
}

export function clockChanged(): boolean {
  return Math.abs(clockDifference() - differenceWhenAdjusted) > CLOCK_CHANGE_MS
}

export function toServerTime(time: number): Date {
  return new Date(time + offsetMs)
}

export function currentTime(): Date {
  return toServerTime(deviceTime())
}
