import * as m from 'motion/react-m'
import { Suspense, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'
import { useRouteChange } from '@/hooks/useRouteChange'
import { Footer } from './Footer'
import { Header } from './Header'
import { Notices } from './Notices'

/** The frame around every page: skip link, header, page content and footer. */
export function Layout() {
  const mainRef = useRef<HTMLElement>(null)
  const { pathname } = useLocation()
  useRouteChange(mainRef)
  const [firstPathname] = useState(pathname)

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="fixed top-3 left-3 z-50 -translate-y-20 rounded-control bg-ink px-4 py-3 font-semibold text-canvas focus:translate-y-0"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" ref={mainRef} tabIndex={-1} className="grow outline-none">
        {/* A new key per address replays the entrance on every page change. The
            page a visit starts on shows at once instead. */}
        <m.div
          key={pathname}
          initial={pathname !== firstPathname && { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
        >
          <ErrorBoundary>
            <Suspense fallback={null}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </m.div>
      </main>
      <Footer />
      <Notices />
    </div>
  )
}
