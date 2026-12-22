import { z } from 'zod'
import { respond, ServiceError } from '../server/http.js'
import { getSummaries } from '../server/omdb.js'

// Capped, because each ID costs one request from OMDb's daily limit.
const idsSchema = z.array(z.string().regex(/^tt\d{7,10}$/)).min(1).max(12)

/** GET /api/movies?ids=tt0041959,tt0078748 */
export function GET(request: Request) {
  return respond(async () => {
    const list = new URL(request.url).searchParams.get('ids')?.split(',')
    const ids = idsSchema.safeParse(list)
    if (!ids.success) throw new ServiceError('invalid_request', 'Bad list of film IDs')
    return getSummaries([...new Set(ids.data)])
  })
}
