import { useEffect, useRef, useState } from 'react'

export function useOnScreen<Target extends Element>(visiblePart = 0.35) {
  const ref = useRef<Target>(null)
  const [onScreen, setOnScreen] = useState(false)

  useEffect(() => {
    if (!ref.current) return
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), {
      threshold: visiblePart,
    })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [visiblePart])

  return { ref, onScreen }
}
