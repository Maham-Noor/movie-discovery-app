import { useInView } from 'motion/react'
import { useRef, type ReactNode } from 'react'

interface WhenNearProps {
  /** Same size as the content, so the page doesn't move when it appears. */
  fallback: ReactNode
  children: ReactNode
}

/**
 * Waits to show, and so to load, its content until the visitor scrolls near.
 * Films nobody scrolls to then cost no requests.
 */
export function WhenNear({ fallback, children }: WhenNearProps) {
  const ref = useRef<HTMLDivElement>(null)
  const isNear = useInView(ref, { once: true, margin: '300px 0px' })
  return <div ref={ref}>{isNear ? children : fallback}</div>
}
