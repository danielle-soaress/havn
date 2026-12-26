import { useEffect, useRef, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/utils.ts'

const CHARACTER_MS = 38
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

function FounderQuote() {
  const { t } = useTranslation()
  const quote = t('landing.home.problem.quote')
  const ref = useRef<HTMLElement>(null)
  const [typed, setTyped] = useState(reducedMotion ? quote.length : 0)
  const done = typed === quote.length

  useEffect(() => {
    if (reducedMotion || !ref.current) return
    let frame = 0
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        const startedAt = performance.now()
        const step = (now: number) => {
          const count = Math.min(Math.max(Math.floor((now - startedAt) / CHARACTER_MS), 0), quote.length)
          setTyped(count)
          if (count < quote.length) frame = requestAnimationFrame(step)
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
  }, [quote.length])

  return (
    <figure ref={ref} className="flex flex-col gap-4 border-l-3 border-brand pl-6">
      <blockquote className="text-xl leading-snug font-semibold text-brand-light lg:text-2xl">
        <span className="sr-only">{quote}</span>
        <span aria-hidden>
          {quote.slice(0, typed)}
          {!done && <span className="typing-caret" />}
          <span className="opacity-0">{quote.slice(typed)}</span>
        </span>
      </blockquote>
      <figcaption
        className={cn(
          'text-sm leading-snug text-muted-foreground transition-opacity duration-700',
          done ? 'opacity-100' : 'opacity-0',
        )}
      >
        <Trans
          i18nKey="landing.home.problem.quoteAuthor"
          components={{ name: <span className="font-semibold text-foreground" /> }}
        />
      </figcaption>
    </figure>
  )
}

export default FounderQuote
