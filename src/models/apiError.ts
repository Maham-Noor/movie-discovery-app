/** Every way a request to our own API can fail. Shared with the server. */
export type ApiErrorCode =
  | 'invalid_request'
  | 'too_broad'
  | 'rate_limited'
  | 'not_configured'
  | 'unavailable'
  | 'offline'

export interface ApiErrorBody {
  error: { code: ApiErrorCode }
}
