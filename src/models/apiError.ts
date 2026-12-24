/** Every way a request to our own API can fail. Shared with the server. */
export type ApiErrorCode =
  | 'invalid_request'
  | 'not_found'
  | 'too_broad'
  | 'rate_limited'
  | 'not_configured'
  | 'unavailable'
  | 'offline'
  // Only for AI recommendations:
  | 'ai_busy'
  | 'ai_refused'
  | 'ai_not_in_region'

export interface ApiErrorBody {
  error: { code: ApiErrorCode }
}
