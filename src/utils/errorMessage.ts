import type { ApiErrorCode } from '@/models/apiError'
import { ApiError } from '@/services/api/client'

const messages: Record<ApiErrorCode, string> = {
  invalid_request: 'That request didn’t work. Check what you entered and try again.',
  not_found: 'We can’t find this film.',
  too_broad: 'Too many films match. Add another word or a few more letters.',
  rate_limited: 'We’ve reached today’s limit for film lookups. Try again tomorrow.',
  not_configured: 'Film data isn’t set up on this server yet.',
  unavailable: 'Film data isn’t loading right now. Try again in a moment.',
  offline: 'Can’t reach the server. Check your connection and try again.',
}

/** Turns any failure into words a visitor can act on. */
export function errorMessage(error: unknown) {
  return messages[error instanceof ApiError ? error.code : 'unavailable']
}

/** Repeating the same request can't help when the request is the problem. */
export function canRetry(error: unknown) {
  return !(error instanceof ApiError && ['invalid_request', 'not_found', 'too_broad'].includes(error.code))
}
