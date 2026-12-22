import { respond, ServiceError } from '../server/http.js'
import { getDetails, imdbIdSchema } from '../server/omdb.js'

/** GET /api/movie?id=tt0041959 */
export function GET(request: Request) {
  return respond(async () => {
    const id = imdbIdSchema.safeParse(new URL(request.url).searchParams.get('id'))
    if (!id.success) throw new ServiceError('invalid_request', 'Bad film ID')
    return getDetails(id.data)
  })
}
