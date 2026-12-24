const timeFormat = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })
const timeWithSecondsFormat = new Intl.DateTimeFormat('pt-BR', { timeStyle: 'medium' })

export function formatTime(date: Date): string {
  return timeFormat.format(date)
}

export function formatTimeWithSeconds(date: Date): string {
  return timeWithSecondsFormat.format(date)
}

export function formatOffset(seconds: number): string {
  const sign = seconds > 0 ? '+' : seconds < 0 ? '−' : ''
  return `${sign}${Math.abs(seconds)} s`
}

export function formatElapsed(since: Date, now: Date): string {
  const minutes = Math.max(0, Math.floor((now.getTime() - since.getTime()) / 60_000))
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  return hours < 24 ? `${hours} h` : `${Math.floor(hours / 24)} d`
}
