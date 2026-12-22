import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useSession } from '@/viewmodels/useSession'
import { paths } from './paths'

/** Pages for signed-in visitors. Others sign in first, then come back. */
export function RequireUser() {
  const { session } = useSession()
  const { pathname, search } = useLocation()

  if (session.status === 'loading') {
    return (
      <p role="status" className="container-page min-h-[80dvh] pt-32 text-lg text-muted">
        Checking your account…
      </p>
    )
  }
  if (session.status === 'signedOut') {
    return <Navigate to={paths.login} state={{ from: pathname + search }} replace />
  }
  return <Outlet />
}

/** Sign-in pages. Leads signed-in visitors on to where they were going. */
export function GuestOnly() {
  const { session } = useSession()
  const state = useLocation().state as { from?: unknown } | null

  if (session.status === 'signedIn') {
    const to = typeof state?.from === 'string' ? state.from : paths.home
    return <Navigate to={to} replace />
  }
  return <Outlet />
}
