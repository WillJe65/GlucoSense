import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/cn'

interface SlidingNumberProps {
  value: number
  decimals?: number
  prefix?: string
  suffix?: string
  durationMs?: number
  className?: string
}

/**
 * Adapted from 21st.dev Sliding Number / Animated KPI Metric.
 * Smooth cubic-out numeric tween with tabular-nums; respects prefers-reduced-motion.
 */
export function SlidingNumber({
  value,
  decimals = 1,
  prefix = '',
  suffix = '',
  durationMs = 260,
  className,
}: SlidingNumberProps) {
  const [display, setDisplay] = useState(value)
  const prevRef = useRef(value)

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced || prevRef.current === value) {
      prevRef.current = value
      setDisplay(value)
      return
    }

    const from = prevRef.current
    const to = value
    const start = performance.now()
    let rafId = 0

    const tick = (now: number) => {
      const elapsed = now - start
      const t = Math.min(1, elapsed / durationMs)
      // Cubic ease-out (no bounce, per unslop & impeccable)
      const eased = 1 - Math.pow(1 - t, 3)
      setDisplay(from + (to - from) * eased)
      if (t < 1) {
        rafId = requestAnimationFrame(tick)
      } else {
        prevRef.current = to
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [value, durationMs])

  return (
    <span className={cn('num-mono', className)}>
      {prefix}
      {display.toFixed(decimals)}
      {suffix}
    </span>
  )
}
