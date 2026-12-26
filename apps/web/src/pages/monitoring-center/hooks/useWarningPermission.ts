import { useState } from 'react'
import { previewAlarm } from '../lib/alarm.ts'

export function useWarningPermission() {
  const [audio, setAudio] = useState<AudioContext | null>(null)

  const enable = () => {
    const context = new AudioContext()
    previewAlarm(context)
    setAudio(context)
    if ('Notification' in window && Notification.permission === 'default') void Notification.requestPermission()
  }

  return { audio, enable }
}
