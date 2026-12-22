import { useEffect, useRef, type RefObject } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

/**
 * A normal website starts at the top of each new page with focus reset. A
 * single-page app has to do that itself, or keyboard and screen reader users
 * are left on a link that no longer exists.
 */
export function useRouteChange(mainRef: RefObject<HTMLElement | null>) {
  const { pathname } = useLocation()
  const navigationType = useNavigationType()
  const previousPathname = useRef(pathname)

  useEffect(() => {
    if (previousPathname.current === pathname) return
    previousPathname.current = pathname

    // On back and forward (POP) the browser restores the old scroll position.
    if (navigationType !== 'POP') window.scrollTo(0, 0)
    mainRef.current?.focus({ preventScroll: true })
  }, [pathname, navigationType, mainRef])
}
