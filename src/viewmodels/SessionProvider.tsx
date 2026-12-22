import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session, User } from '@/models/user'
import { auth } from '@/services/auth/auth'
import { SessionContext, type SessionContextValue } from './useSession'

const toSession = (user: User | null): Session =>
  user ? { status: 'signedIn', user } : { status: 'signedOut' }

/** Follows the current user and shares them with every component below. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>({ status: 'loading' })

  useEffect(() => auth.onUserChange((user) => setSession(toSession(user))), [])

  const value = useMemo<SessionContextValue>(
    () => ({
      session,
      signIn: async (credentials) => setSession(toSession(await auth.signIn(credentials))),
      register: async (credentials) => setSession(toSession(await auth.register(credentials))),
      signOut: async () => {
        await auth.signOut()
        setSession(toSession(null))
      },
    }),
    [session],
  )

  return <SessionContext value={value}>{children}</SessionContext>
}
