import { z } from 'zod'
import { respond, ServiceError } from '../server/http.js'
import { recommend } from '../server/recommend.js'
import { checkRate, checkRegion } from '../server/visitors.js'
import {
  MAX_EARLIER_REQUESTS,
  MAX_FAVOURITE_TITLES,
  MAX_REQUEST_LENGTH,
  MAX_SEEN_TITLES,
} from '../src/models/recommendation.js'

const wordsSchema = z.string().trim().min(1).max(MAX_REQUEST_LENGTH)
const titleSchema = z.string().trim().min(1).max(200)

const requestSchema = z.object({
  request: wordsSchema,
  earlier: z.array(wordsSchema).max(MAX_EARLIER_REQUESTS),
  seen: z.array(titleSchema).max(MAX_SEEN_TITLES),
  favourites: z.array(titleSchema).max(MAX_FAVOURITE_TITLES),
})

/** POST /api/recommend with a RecommendationRequest as JSON. */
export function POST(request: Request) {
  return respond(async () => {
    checkRegion(request)
    // Other websites can't send this type from a visitor's browser.
    if (!request.headers.get('content-type')?.startsWith('application/json')) {
      throw new ServiceError('invalid_request', 'Expected JSON')
    }
    const wanted = requestSchema.safeParse(await request.json().catch(() => null))
    if (!wanted.success) throw new ServiceError('invalid_request', 'Bad recommendation request')
    checkRate(request)
    return recommend(wanted.data)
  }, 'no-store')
}
