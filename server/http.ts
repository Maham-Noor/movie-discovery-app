import type { ApiErrorBody, ApiErrorCode } from '../src/models/apiError.js'

const statusByCode: Record<Exclude<ApiErrorCode, 'offline'>, number> = {
  invalid_request: 400,
  not_found: 404,
  too_broad: 400,
  rate_limited: 429,
  not_configured: 500,
  unavailable: 502,
  ai_busy: 503,
  ai_refused: 422,
  ai_not_in_region: 403,
}

/** A failure we understand and can safely describe to the browser. */
export class ServiceError extends Error {
  readonly code: keyof typeof statusByCode

  constructor(code: keyof typeof statusByCode, message: string) {
    super(message)
    this.code = code
  }
}

// Film facts rarely change. Letting the CDN reuse answers for a day keeps the
// site fast and protects OMDb's daily request limit.
const CACHE_FOR_A_DAY = 'public, max-age=300, s-maxage=86400, stale-while-revalidate=604800'

/** Runs an endpoint and turns its result, or its failure, into a response. */
export async function respond(
  getBody: () => Promise<unknown>,
  cacheControl = CACHE_FOR_A_DAY,
): Promise<Response> {
  try {
    const body = await getBody()
    return Response.json(body, { headers: { 'Cache-Control': cacheControl } })
  } catch (error) {
    const known = error instanceof ServiceError ? error : null
    const code = known?.code ?? 'unavailable'
    // Details go to the server log only. The browser receives just the code.
    if (statusByCode[code] >= 429) console.error(`[api] ${code}:`, error)

    const body: ApiErrorBody = { error: { code } }
    return Response.json(body, {
      status: statusByCode[code],
      headers: { 'Cache-Control': 'no-store' },
    })
  }
}
