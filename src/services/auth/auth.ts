import type { Credentials, User } from '@/models/user'
import { reportError } from '@/services/monitoring/reportError'
import { AuthError, toAuthError } from './authError'

type FirebaseAuth = typeof import('./firebaseAuth')

async function load(): Promise<FirebaseAuth> {
  const { VITE_FIREBASE_API_KEY, VITE_FIREBASE_PROJECT_ID } = import.meta.env
  if (!VITE_FIREBASE_API_KEY || !VITE_FIREBASE_PROJECT_ID) throw new AuthError('not_configured')
  return import('./firebaseAuth')
}

async function run<T>(action: (firebase: FirebaseAuth) => Promise<T>) {
  try {
    return await action(await load())
  } catch (error) {
    const known = toAuthError(error)
    if (known.code === 'unknown') reportError(error)
    throw known
  }
}

/** Accounts. Every method fails with an AuthError and nothing else. */
export const auth = {
  /** Reports the current user, then every change. Returns a way to stop. */
  onUserChange(notify: (user: User | null) => void) {
    let isActive = true
    let stop = () => {}
    load().then(
      (firebase) => {
        if (isActive) stop = firebase.onUserChange(notify)
      },
      // Films can still be browsed when accounts are unavailable.
      () => {
        if (isActive) notify(null)
      },
    )
    return () => {
      isActive = false
      stop()
    }
  },

  register: (credentials: Credentials) => run((firebase) => firebase.register(credentials)),

  signIn: (credentials: Credentials) => run((firebase) => firebase.signIn(credentials)),

  signOut: () => run((firebase) => firebase.signOut()),

  /** Succeeds for unknown addresses too: who has an account is private. */
  async sendPasswordReset(email: string) {
    try {
      await run((firebase) => firebase.sendPasswordReset(email))
    } catch (error) {
      if (toAuthError(error).code !== 'wrong_credentials') throw error
    }
  },
}
