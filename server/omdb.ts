import { z } from 'zod'
import type { MovieSearchResult, MovieSummary } from '../src/models/movie.js'
import { ServiceError } from './http.js'

const OMDB_URL = 'https://www.omdbapi.com/'
const RESULTS_PER_PAGE = 10
/** OMDb refuses to go past page 100. */
export const MAX_PAGE = 100

const failureSchema = z.object({ Response: z.literal('False'), Error: z.string() })

const searchItemSchema = z.object({
  imdbID: z.string(),
  Title: z.string(),
  Year: z.string(),
  Poster: z.string(),
})

const searchSchema = z.object({
  Search: z.array(searchItemSchema),
  totalResults: z.coerce.number(),
})

const movieSchema = searchItemSchema.extend({ Genre: z.string(), imdbRating: z.string() })

/** OMDb writes "N/A" for anything it doesn't know. */
const known = (value: string) => (value === 'N/A' ? null : value)

function toNumber(value: string) {
  const number = Number.parseFloat(value)
  return Number.isNaN(number) ? null : number
}

function toSummary(item: z.infer<typeof searchItemSchema>): MovieSummary {
  return {
    id: item.imdbID,
    title: item.Title,
    year: toNumber(item.Year),
    posterUrl: known(item.Poster)?.replace(/^http:/, 'https:') ?? null,
    rating: null,
    genres: [],
  }
}

async function requestOmdb(params: Record<string, string>): Promise<unknown> {
  const apiKey = process.env.OMDB_API_KEY?.trim()
  if (!apiKey) throw new ServiceError('not_configured', 'OMDB_API_KEY is missing')

  let status: number
  let body: unknown
  try {
    const query = new URLSearchParams({ ...params, apikey: apiKey })
    const response = await fetch(`${OMDB_URL}?${query}`, { signal: AbortSignal.timeout(8000) })
    status = response.status
    body = await response.json()
  } catch (error) {
    // Only the error's name is kept: its text could contain the URL and key.
    const reason = error instanceof Error ? error.name : 'unknown error'
    throw new ServiceError('unavailable', `OMDb request failed (${reason})`)
  }

  // OMDb answers 401 both for a wrong key and for a used-up daily limit.
  if (status === 401) {
    const failure = failureSchema.safeParse(body)
    throw failure.success && /limit/i.test(failure.data.Error)
      ? new ServiceError('rate_limited', 'OMDb daily limit reached')
      : new ServiceError('not_configured', 'OMDb rejected the API key')
  }
  if (status !== 200) throw new ServiceError('unavailable', `OMDb answered ${status}`)
  return body
}

/** Checks a reply has the shape we expect before anything else uses it. */
function parseReply<T>(schema: z.ZodType<T>, body: unknown): T {
  const reply = schema.safeParse(body)
  if (!reply.success) throw new ServiceError('unavailable', 'OMDb sent an unexpected reply')
  return reply.data
}

export async function searchMovies(title: string, page: number): Promise<MovieSearchResult> {
  const body = await requestOmdb({ s: title, page: String(page), type: 'movie' })

  // OMDb reports "nothing found" as an error, but for us it is a normal answer.
  const failure = failureSchema.safeParse(body)
  if (failure.success) {
    if (/not found/i.test(failure.data.Error)) return { movies: [], total: 0, page, pageCount: 0 }
    if (/too many/i.test(failure.data.Error)) throw new ServiceError('too_broad', 'Search too broad')
    throw new ServiceError('unavailable', failure.data.Error)
  }

  const { Search, totalResults } = parseReply(searchSchema, body)
  // OMDb sometimes lists the same film twice.
  const unique = new Map(Search.map((item) => [item.imdbID, toSummary(item)]))
  return {
    movies: [...unique.values()],
    total: totalResults,
    page,
    pageCount: Math.min(Math.ceil(totalResults / RESULTS_PER_PAGE), MAX_PAGE),
  }
}

async function getSummary(id: string): Promise<MovieSummary> {
  const movie = parseReply(movieSchema, await requestOmdb({ i: id }))
  return {
    ...toSummary(movie),
    rating: toNumber(movie.imdbRating),
    genres: known(movie.Genre)?.split(', ') ?? [],
  }
}

/** Looks up several films. One bad ID doesn't spoil the rest of the list. */
export async function getSummaries(ids: string[]): Promise<MovieSummary[]> {
  const results = await Promise.allSettled(ids.map(getSummary))
  const movies = results.flatMap((result) => (result.status === 'fulfilled' ? [result.value] : []))

  const firstFailure = results.find((result) => result.status === 'rejected')
  if (movies.length === 0 && firstFailure) throw firstFailure.reason
  return movies
}
