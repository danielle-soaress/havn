import { useEffect, useRef } from 'react'

export function useRestOffScreen<Target extends Element>() {
  const ref = useRef<Target>(null)

  useEffect(() => {
    if (!ref.current) return
    const resting = new Map<Element, Animation[]>()

    const rest = (section: Element) => {
      const moving = section
        .getAnimations({ subtree: true })
        .filter((animation) => animation instanceof CSSAnimation && animation.playState === 'running')
      for (const animation of moving) animation.pause()
      resting.set(section, [...(resting.get(section) ?? []), ...moving])
    }

    const wake = (section: Element) => {
      for (const animation of resting.get(section) ?? []) if (animation.playState === 'paused') animation.play()
      resting.delete(section)
    }

    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) wake(target)
        else rest(target)
      }
    })
    for (const section of ref.current.querySelectorAll('section, figure')) observer.observe(section)
    return () => {
      observer.disconnect()
      for (const section of resting.keys()) wake(section)
    }
  }, [])

  return ref
}
