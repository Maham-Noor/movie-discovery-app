import { useEffect, useState } from 'react'

/** True once the page has moved down by more than `offset` pixels. */
export function useHasScrolled(offset = 16) {
  const [hasScrolled, setHasScrolled] = useState(() => window.scrollY > offset)

  useEffect(() => {
    const update = () => setHasScrolled(window.scrollY > offset)
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [offset])

  return hasScrolled
}
