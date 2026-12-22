import type { ApiErrorBody, ApiErrorCode } from '@/models/apiError'

export class ApiError extends Error {
  readonly code: ApiErrorCode

  constructor(code: ApiErrorCode) {
    super(`API request failed: ${code}`)
    this.name = 'ApiError'
    this.code = code
  }
}

async function request<T>(path: string): Promise<T> {
  let response: Response
  try {
    response = await fetch(path)
  } catch {
    // fetch only rejects when no answer arrived at all.
    throw new ApiError('offline')
  }

  const body: unknown = await response.json().catch(() => null)
  if (!response.ok || body === null) {
    throw new ApiError((body as ApiErrorBody | null)?.error?.code ?? 'unavailable')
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

export function clearApiCache() {
  cache.clear()
}
