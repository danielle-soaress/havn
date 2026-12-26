import i18n from '@/shared/i18n/i18n.ts'

export function formatTime(date: Date): string {
  return new Intl.DateTimeFormat(i18n.language, { hour: '2-digit', minute: '2-digit' }).format(date)
}

export function formatTimeWithSeconds(date: Date): string {
  return new Intl.DateTimeFormat(i18n.language, { timeStyle: 'medium' }).format(date)
}

export function formatDay(date: Date): string {
  return new Intl.DateTimeFormat(i18n.language, { day: '2-digit', month: '2-digit' }).format(date)
}

export function formatOffset(seconds: number): string {
  const sign = seconds > 0 ? '+' : seconds < 0 ? '−' : ''
  return `${sign}${Math.abs(seconds)} s`
}

export function formatAgo(since: Date, now: Date): string {
  if (now.getTime() - since.getTime() < 60_000) return i18n.t('common.now')
  return i18n.t('common.ago', { duration: formatElapsed(since, now) })
}

export function formatElapsed(since: Date, now: Date): string {
  const minutes = Math.max(0, Math.floor((now.getTime() - since.getTime()) / 60_000))
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  return hours < 24 ? `${hours} h` : `${Math.floor(hours / 24)} d`
}
