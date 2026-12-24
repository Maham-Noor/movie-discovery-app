import type { ApiErrorBody, ApiErrorCode } from '@/models/apiError'
import { reportError } from '@/services/monitoring/reportError'

export class ApiError extends Error {
  readonly code: ApiErrorCode

  constructor(code: ApiErrorCode) {
    super(`API request failed: ${code}`)
    this.name = 'ApiError'
    this.code = code
  }
}

/** Failures that need fixing. The others are part of normal use. */
const codesToReport: ApiErrorCode[] = ['unavailable', 'not_configured', 'rate_limited']

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(path, init)
  } catch {
    // fetch only rejects when no answer arrived at all.
    throw new ApiError('offline')
  }

  const body: unknown = await response.json().catch(() => null)
  if (!response.ok || body === null) {
    const error = new ApiError((body as ApiErrorBody | null)?.error?.code ?? 'unavailable')
    // Without the part after the question mark, which holds what people search.
    const endpoint = path.split('?')[0] ?? path
    if (codesToReport.includes(error.code)) reportError(error, { endpoint })
    throw error
  }
  return body as T
}

const cache = new Map<string, Promise<unknown>>()

/**
 * Fetches JSON from our API, reusing earlier answers until the page reloads.
 * Two components asking for the same thing share one request.
 */
export function getJson<T>(path: string): Promise<T> {
  const cached = cache.get(path)
  if (cached) return cached as Promise<T>

  const pending = request<T>(path)
  cache.set(path, pending)
  // Forget failures, so trying again really does try again.
  pending.catch(() => cache.delete(path))
  return pending
}

/** Sends JSON to our API. Answers are never reused. */
export function postJson<T>(path: string, body: unknown): Promise<T> {
  return request<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

export function clearApiCache() {
  cache.clear()
}
