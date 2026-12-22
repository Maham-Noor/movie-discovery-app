import { toAuthError, type AuthErrorCode } from '@/services/auth/authError'

const messages: Record<AuthErrorCode, string> = {
  // Never says which one is wrong: that would reveal who has an account.
  wrong_credentials: 'That email and password don’t match. Check both and try again.',
  email_taken: 'There’s already an account with this email. Sign in instead.',
  invalid_email: 'That email address doesn’t look right. Check it and try again.',
  weak_password: 'That password is too easy to guess. Try a longer one.',
  too_many_attempts: 'Too many attempts. Wait a few minutes, or reset your password.',
  account_disabled: 'This account has been turned off.',
  not_configured: 'Accounts aren’t set up on this site yet.',
  offline: 'Can’t reach the sign-in service. Check your connection and try again.',
  unknown: 'Something went wrong on our side. Try again in a moment.',
}

export function authErrorMessage(error: unknown) {
  return messages[toAuthError(error).code]
}
