import { useEffect, useRef, useState } from 'react'
import i18n from '@/shared/i18n/i18n.ts'

const DURATION_MS = 1800
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

function formatPercent(value: number, decimals: number) {
  return `${value.toLocaleString(i18n.language, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}%`
}

function CountUp({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [current, setCurrent] = useState(reducedMotion ? value : 0)

  useEffect(() => {
    if (reducedMotion || !ref.current) return
    let frame = 0
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        const startedAt = performance.now()
        const step = (now: number) => {
          const progress = Math.min(Math.max((now - startedAt) / DURATION_MS, 0), 1)
          setCurrent(value * (1 - (1 - progress) ** 3))
          if (progress < 1) frame = requestAnimationFrame(step)
        }
        frame = requestAnimationFrame(step)
      },
      { threshold: 0.6 },
    )
    observer.observe(ref.current)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [value])

  return (
    <>
      <span ref={ref} aria-hidden>
        {formatPercent(current, decimals)}
      </span>
      <span className="sr-only">{formatPercent(value, decimals)}</span>
    </>
  )
}

export default CountUp
