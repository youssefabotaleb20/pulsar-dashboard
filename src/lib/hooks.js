import { useEffect, useRef, useState } from 'react'

export const reducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

const easeOut = (t) => 1 - (1 - t) ** 3

/** Counts from the last shown number to the new one. */
export function useTween(target, ms = 700) {
  const [value, setValue] = useState(target)
  const shown = useRef(target)

  useEffect(() => {
    const from = shown.current
    if (from === target) return
    const start = performance.now()
    const length = reducedMotion() ? 0 : ms
    let frame
    const tick = (now) => {
      const t = length ? Math.min(1, Math.max(0, now - start) / length) : 1
      shown.current = t === 1 ? target : from + (target - from) * easeOut(t)
      setValue(shown.current)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, ms])

  return value
}

/** True once the element has been scrolled into view, and from then on. */
export function useSeen() {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (seen || !ref.current) return
    const watcher = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setSeen(true),
      { threshold: 0.2 },
    )
    watcher.observe(ref.current)
    return () => watcher.disconnect()
  }, [seen])
  return [ref, seen]
}
