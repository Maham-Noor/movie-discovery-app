import { ServiceError } from './http.js'

/**
 * Google's free plan may not be offered to people in the European Economic
 * Area, Switzerland or the United Kingdom. Overseas parts of the EU have codes
 * of their own (second line).
 */
const excludedCountries = new Set(
  (
    'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO CH GB ' +
    'AX GF GP MF MQ RE YT'
  ).split(' '),
)

/** Vercel adds the visitor's country to each request. It is absent locally. */
export function checkRegion(request: Request) {
  const country = request.headers.get('x-vercel-ip-country')
  if (country && excludedCountries.has(country.toUpperCase())) {
    throw new ServiceError('ai_not_in_region', 'The AI may not be offered in this country')
  }
}

const WINDOW_MS = 60_000
const MAX_PER_WINDOW = 6
const recentVisits = new Map<string, number[]>()

export function clearRateLimits() {
  recentVisits.clear()
}

/**
 * Stops one visitor from using up the free plan for everyone. Each running
 * copy of the server counts separately, so this is a brake, not a guarantee.
 */
export function checkRate(request: Request) {
  const now = Date.now()
  for (const [visitor, times] of recentVisits) {
    if (times.every((time) => now - time >= WINDOW_MS)) recentVisits.delete(visitor)
  }

  const visitor = request.headers.get('x-real-ip') ?? 'local'
  const times = (recentVisits.get(visitor) ?? []).filter((time) => now - time < WINDOW_MS)
  if (times.length >= MAX_PER_WINDOW) throw new ServiceError('ai_busy', 'Too many requests')
  recentVisits.set(visitor, [...times, now])
}
