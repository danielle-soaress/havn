import { useEffect, useRef, useState, type RefObject } from 'react'

export interface ScrollEdges {
  before: boolean
  after: boolean
}

function hiddenEdges(element: HTMLElement): ScrollEdges {
  const { scrollLeft, scrollTop, scrollWidth, scrollHeight, clientWidth, clientHeight } = element
  return {
    before: scrollLeft > 1 || scrollTop > 1,
    after: scrollWidth - clientWidth - scrollLeft > 1 || scrollHeight - clientHeight - scrollTop > 1,
  }
}

export function useScrollEdges<Element extends HTMLElement>(
  contentKey: string,
): { ref: RefObject<Element | null>; edges: ScrollEdges } {
  const ref = useRef<Element>(null)
  const [edges, setEdges] = useState<ScrollEdges>({ before: false, after: false })

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const measure = () => {
      const next = hiddenEdges(element)
      setEdges((current) => (current.before === next.before && current.after === next.after ? current : next))
    }
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    element.addEventListener('scroll', measure, { passive: true })
    return () => {
      observer.disconnect()
      element.removeEventListener('scroll', measure)
    }
  }, [contentKey])

  return { ref, edges }
}
