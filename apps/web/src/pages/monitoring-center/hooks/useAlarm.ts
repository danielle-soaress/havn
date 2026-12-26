import { useEffect } from 'react'
import { playAlarm, type AlarmMode } from '../lib/alarm.ts'

export function useAlarm(audio: AudioContext | null, alertId: string | null, mode: AlarmMode) {
  useEffect(() => {
    if (!audio || !alertId) return
    return playAlarm(audio, mode)
  }, [audio, alertId, mode])
}
