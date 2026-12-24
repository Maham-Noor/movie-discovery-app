import type { Credentials, User } from '@/models/user'

/*
 * Stands in for services/auth/firebaseAuth.ts: same functions, but accounts
 * live in memory. Failures carry the codes the real Firebase uses.
 */
const accounts = new Map<string, string>()
const listeners = new Set<(user: User | null) => void>()
let current: User | null = null
let nextFailure: string | null = null
let ready = Promise.resolve()

const fail = (code: string) => Object.assign(new Error(code), { code })

function setCurrent(user: User | null) {
  current = user
  listeners.forEach((notify) => notify(user))
}

function begin() {
  const code = nextFailure
  nextFailure = null
  if (code) throw fail(code)
}

/** Lets tests arrange accounts, a session or the next failure. */
export const fakeFirebase = {
  addAccount: ({ email, password }: Credentials) => accounts.set(email, password),
  startSignedIn: (email = 'ada@example.com') => {
    current = { id: email, email }
  },
  /** Keeps the app from learning who is signed in until the result is called. */
  holdSession() {
    let release = () => {}
    ready = new Promise((resolve) => {
      release = resolve
    })
    return () => release()
  },
  failNextWith: (code: string) => {
    nextFailure = code
  },
  reset() {
    accounts.clear()
    listeners.clear()
    current = null
    nextFailure = null
    ready = Promise.resolve()
  },
}

export function onUserChange(notify: (user: User | null) => void) {
  listeners.add(notify)
  void ready.then(() => listeners.has(notify) && notify(current))
  return () => {
    listeners.delete(notify)
  }
}

export async function register({ email, password }: Credentials) {
  begin()
  if (accounts.has(email)) throw fail('auth/email-already-in-use')
  accounts.set(email, password)
  const user = { id: email, email }
  setCurrent(user)
  return user
}

export async function signIn({ email, password }: Credentials) {
  begin()
  if (accounts.get(email) !== password) throw fail('auth/invalid-credential')
  const user = { id: email, email }
  setCurrent(user)
  return user
}

export async function signOut() {
  begin()
  setCurrent(null)
}

export async function sendPasswordReset(email: string) {
  begin()
  if (!accounts.has(email)) throw fail('auth/user-not-found')
}
