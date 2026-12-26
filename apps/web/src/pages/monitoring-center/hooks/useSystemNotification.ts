import { useEffect } from 'react'

function notify(tag: string, title: string, body: string): Notification | null {
  if (!('Notification' in window) || Notification.permission !== 'granted' || document.hasFocus()) return null
  try {
    const notification = new Notification(title, { tag, body, requireInteraction: true, silent: true })
    notification.onclick = () => {
      window.focus()
      notification.close()
    }
    return notification
  } catch {
    return null
  }
}

export function useSystemNotification(alertId: string | null, title: string, body: string) {
  useEffect(() => {
    if (!alertId) return
    const notification = notify(alertId, title, body)
    return () => notification?.close()
  }, [alertId, title, body])
}
