export type AuthErrorCode =
  | 'wrong_credentials'
  | 'email_taken'
  | 'invalid_email'
  | 'weak_password'
  | 'too_many_attempts'
  | 'account_disabled'
  | 'not_configured'
  | 'offline'
  | 'unknown'

export class AuthError extends Error {
  readonly code: AuthErrorCode

  constructor(code: AuthErrorCode) {
    super(code)
    this.name = 'AuthError'
    this.code = code
  }
}

const firebaseCodes: Record<string, AuthErrorCode> = {
  'auth/invalid-credential': 'wrong_credentials',
  'auth/wrong-password': 'wrong_credentials',
  'auth/user-not-found': 'wrong_credentials',
  'auth/email-already-in-use': 'email_taken',
  'auth/invalid-email': 'invalid_email',
  'auth/weak-password': 'weak_password',
  'auth/password-does-not-meet-requirements': 'weak_password',
  'auth/too-many-requests': 'too_many_attempts',
  'auth/user-disabled': 'account_disabled',
  'auth/network-request-failed': 'offline',
  'auth/operation-not-allowed': 'not_configured',
  'auth/configuration-not-found': 'not_configured',
  'auth/invalid-api-key': 'not_configured',
  'auth/api-key-not-valid.-please-pass-a-valid-api-key.': 'not_configured',
}

/** Translates Firebase's errors, so the rest of the app never sees them. */
export function toAuthError(error: unknown): AuthError {
  if (error instanceof AuthError) return error
  // A TypeError here means the browser could not download the sign-in code.
  if (error instanceof TypeError) return new AuthError('offline')
  const code = (error as { code?: unknown } | null)?.code
  return new AuthError((typeof code === 'string' && firebaseCodes[code]) || 'unknown')
}
