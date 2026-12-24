import { useEffect } from 'react'

const FLASH_MS = 1000

export function useFlashingTitle(title: string | null) {
  useEffect(() => {
    if (title === null) return
    const original = document.title
    document.title = title
    const timer = setInterval(() => {
      document.title = document.title === title ? original : title
    }, FLASH_MS)
    return () => {
      clearInterval(timer)
      document.title = original
    }
  }, [title])
}
