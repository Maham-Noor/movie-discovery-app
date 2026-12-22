export interface User {
  id: string
  email: string
}

export interface Credentials {
  email: string
  password: string
}

/** Who is using the app. It is `loading` until Firebase has checked. */
export type Session =
  | { status: 'loading' }
  | { status: 'signedOut' }
  | { status: 'signedIn'; user: User }
