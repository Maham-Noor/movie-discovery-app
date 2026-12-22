import { z } from 'zod'
import { respond, ServiceError } from '../server/http.js'
import { MAX_PAGE, searchMovies } from '../server/omdb.js'

const querySchema = z.object({
  title: z.string().trim().min(1).max(100),
  page: z.coerce.number().int().min(1).max(MAX_PAGE).default(1),
})

/** GET /api/search?title=alien&page=1 */
export function GET(request: Request) {
  return respond(async () => {
    const query = querySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams))
    if (!query.success) throw new ServiceError('invalid_request', 'Bad search query')
    return searchMovies(query.data.title, query.data.page)
  })
}
