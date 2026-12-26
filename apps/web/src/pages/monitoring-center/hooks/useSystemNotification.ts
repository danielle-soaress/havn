import { useEffect } from 'react'

function notify(tag: string, body: string): Notification | null {
  if (!('Notification' in window) || Notification.permission !== 'granted' || document.hasFocus()) return null
  try {
    const notification = new Notification('Novo alerta', { tag, body, requireInteraction: true, silent: true })
    notification.onclick = () => {
      window.focus()
      notification.close()
    }
    return notification
  } catch {
    return null
  }
}

export function useSystemNotification(alertId: string | null, body: string) {
  useEffect(() => {
    if (!alertId) return
    const notification = notify(alertId, body)
    return () => notification?.close()
  }, [alertId, body])
}
