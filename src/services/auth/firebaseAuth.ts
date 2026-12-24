import {
  browserLocalPersistence,
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  indexedDBLocalPersistence,
  initializeAuth,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  type User as FirebaseUser,
} from 'firebase/auth'
import type { Credentials, User } from '@/models/user'
import { app } from '../firebase/app'

/*
 * The only file that knows about Firebase Auth. It is loaded on demand by
 * auth.ts, which keeps Firebase out of the first download.
 */

// Remembers the visitor after the browser closes. The second option is a
// fallback for browsers that block the first.
const auth = initializeAuth(app, {
  persistence: [indexedDBLocalPersistence, browserLocalPersistence],
})

// Only for development: a local stand-in for Firebase, see the README.
const emulatorUrl = import.meta.env.VITE_AUTH_EMULATOR_URL
if (import.meta.env.DEV && emulatorUrl) {
  connectAuthEmulator(auth, emulatorUrl, { disableWarnings: true })
}

const toUser = ({ uid, email }: FirebaseUser): User => ({ id: uid, email: email ?? '' })

export function onUserChange(notify: (user: User | null) => void) {
  return onAuthStateChanged(auth, (user) => notify(user && toUser(user)))
}

export async function register({ email, password }: Credentials) {
  return toUser((await createUserWithEmailAndPassword(auth, email, password)).user)
}

export async function signIn({ email, password }: Credentials) {
  return toUser((await signInWithEmailAndPassword(auth, email, password)).user)
}

export const signOut = () => firebaseSignOut(auth)

export const sendPasswordReset = (email: string) => sendPasswordResetEmail(auth, email)
