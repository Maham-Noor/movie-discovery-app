import { createContext, useContext } from 'react'
import type { Credentials, Session } from '@/models/user'

export interface SessionContextValue {
  session: Session
  signIn: (credentials: Credentials) => Promise<void>
  register: (credentials: Credentials) => Promise<void>
  signOut: () => Promise<void>
}

export const SessionContext = createContext<SessionContextValue | null>(null)

/** Who is signed in, and ways to change it. Works anywhere in the app. */
export function useSession() {
  const value = useContext(SessionContext)
  if (!value) throw new Error('useSession needs a <SessionProvider> above it')
  return value
}
