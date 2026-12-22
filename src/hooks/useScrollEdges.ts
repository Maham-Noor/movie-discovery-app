import { useCallback, useEffect, useState, type RefObject } from 'react'

/** Tracks whether a sideways scroller can go further, and moves it. */
export function useScrollEdges(ref: RefObject<HTMLElement | null>) {
  const [edges, setEdges] = useState({ atStart: true, atEnd: true })

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const update = () => {
      const { scrollLeft, clientWidth, scrollWidth } = element
      const atStart = scrollLeft <= 4
      const atEnd = scrollLeft + clientWidth >= scrollWidth - 4
      // Returning the same object tells React nothing changed.
      setEdges((now) => (now.atStart === atStart && now.atEnd === atEnd ? now : { atStart, atEnd }))
    }
    update()
    element.addEventListener('scroll', update, { passive: true })
    const resizeObserver = new ResizeObserver(update)
    resizeObserver.observe(element)
    return () => {
      element.removeEventListener('scroll', update)
      resizeObserver.disconnect()
    }
  }, [ref])

  const scrollByPage = useCallback(
    (direction: 1 | -1) => {
      const element = ref.current
      if (!element) return
      const isCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      element.scrollBy({
        left: direction * element.clientWidth * 0.8,
        behavior: isCalm ? 'instant' : 'smooth',
      })
    },
    [ref],
  )

  return { ...edges, scrollByPage }
}
