import { z } from 'zod'
import type { MovieDetails, MovieSearchResult, MovieSummary } from '../src/models/movie.js'
import { ServiceError } from './http.js'

const OMDB_URL = 'https://www.omdbapi.com/'
const RESULTS_PER_PAGE = 10
/** OMDb refuses to go past page 100. */
export const MAX_PAGE = 100

export const imdbIdSchema = z.string().regex(/^tt\d{7,10}$/)

const failureSchema = z.object({ Response: z.literal('False'), Error: z.string() })

const entities: Record<string, string> = {
  '&apos;': "'",
  '&#39;': "'",
  '&quot;': '"',
  '&lt;': '<',
  '&gt;': '>',
  '&amp;': '&',
}

/** OMDb sometimes writes punctuation as HTML codes: "Dan O&apos;Bannon". */
const text = z
  .string()
  .transform((value) => value.replace(/&(?:apos|#39|quot|lt|gt|amp);/g, (code) => entities[code] ?? code))

const searchItemSchema = z.object({
  imdbID: z.string(),
  Title: text,
  Year: text,
  Poster: text,
})

const searchSchema = z.object({
  Search: z.array(searchItemSchema),
  totalResults: z.coerce.number(),
})

const movieSchema = searchItemSchema.extend({ Genre: text, imdbRating: text })

const detailsSchema = movieSchema.extend({
  Rated: text,
  Released: text,
  Runtime: text,
  Director: text,
  Writer: text,
  Actors: text,
  Plot: text,
  Language: text,
  Country: text,
  Awards: text,
  Ratings: z.array(z.object({ Source: text, Value: text })),
  imdbVotes: text,
  // OMDb leaves this out for some films.
  BoxOffice: text.default('N/A'),
})

/** OMDb writes "N/A" for anything it doesn't know. */
const known = (value: string) => (value === 'N/A' ? null : value)

const toList = (value: string) => known(value)?.split(', ') ?? []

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

function toDetailedSummary(movie: z.infer<typeof movieSchema>): MovieSummary {
  return {
    ...toSummary(movie),
    rating: toNumber(movie.imdbRating),
    genres: toList(movie.Genre),
  }
}

const CACHE_MS = 24 * 60 * 60 * 1000
const MAX_CACHED = 500
const cache = new Map<string, { body: unknown; expires: number }>()

export function clearOmdbCache() {
  cache.clear()
}

/**
 * Reuses answers for a day while the server stays running. The same film often
 * appears in several lists, and each lookup counts towards OMDb's daily limit.
 */
async function requestOmdb(params: Record<string, string>): Promise<unknown> {
  const key = new URLSearchParams(params).toString().toLowerCase()
  const cached = cache.get(key)
  if (cached && cached.expires > Date.now()) return cached.body

  const body = await fetchOmdb(params)
  // A Map keeps insertion order, so the first key is the oldest.
  const oldest = cache.keys().next().value
  if (cache.size >= MAX_CACHED && oldest !== undefined) cache.delete(oldest)
  cache.set(key, { body, expires: Date.now() + CACHE_MS })
  return body
}

async function fetchOmdb(params: Record<string, string>): Promise<unknown> {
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

/** Ignores capitals, accents and punctuation: "Amélie" equals "AMELIE". */
export const comparableTitle = (title: string) =>
  title
    .normalize('NFD')
    .replace(/\p{M}+/gu, '')
    .replaceAll('&', ' and ')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()

/** Finds the film with exactly this title. OMDb guesses, so check its answer. */
async function findExactTitle(title: string): Promise<MovieSummary | null> {
  const movie = movieSchema.safeParse(await requestOmdb({ t: title, type: 'movie' }))
  if (!movie.success || comparableTitle(movie.data.Title) !== comparableTitle(title)) return null
  return toDetailedSummary(movie.data)
}

export async function searchMovies(title: string, page: number): Promise<MovieSearchResult> {
  const body = await requestOmdb({ s: title, page: String(page), type: 'movie' })

  // OMDb reports "nothing found" as an error, but for us it is a normal answer.
  const failure = failureSchema.safeParse(body)
  if (failure.success) {
    if (/not found/i.test(failure.data.Error)) return { movies: [], total: 0, page, pageCount: 0, exactTitleOnly: false }
    if (/too many/i.test(failure.data.Error)) {
      const movie = await findExactTitle(title)
      if (!movie) throw new ServiceError('too_broad', 'Search too broad')
      return { movies: [movie], total: 1, page: 1, pageCount: 1, exactTitleOnly: true }
    }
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
    exactTitleOnly: false,
  }
}

async function getSummary(id: string): Promise<MovieSummary> {
  return toDetailedSummary(parseReply(movieSchema, await requestOmdb({ i: id })))
}

/** Looks up several films. One bad ID doesn't spoil the rest of the list. */
export async function getSummaries(ids: string[]): Promise<MovieSummary[]> {
  const results = await Promise.allSettled(ids.map(getSummary))
  const movies = results.flatMap((result) => (result.status === 'fulfilled' ? [result.value] : []))

  const firstFailure = results.find((result) => result.status === 'rejected')
  if (movies.length === 0 && firstFailure) throw firstFailure.reason
  return movies
}

export interface FilmClue {
  title: string
  year: number
  director: string
}

/** "Birdman" is listed as "Birdman or (The Unexpected Virtue of Ignorance)". */
function isSameTitle(a: string, b: string) {
  const [short, long] = [comparableTitle(a), comparableTitle(b)].sort((x, y) => x.length - y.length)
  return short !== '' && (long === short || long!.startsWith(`${short} `))
}

/**
 * Finds a described film, or null if there is no such film. OMDb answers with
 * its best guess, so the title is checked, and then the year or the director.
 * The year alone isn't enough: OMDb often lists the US release, which can be
 * years after the first one.
 */
export async function findFilm({ title, year, director }: FilmClue): Promise<MovieDetails | null> {
  const queries: Record<string, string>[] = [{ t: title, y: String(year) }, { t: title }]
  for (const query of queries) {
    const movie = detailsSchema.safeParse(await requestOmdb({ ...query, type: 'movie' }))
    if (!movie.success) continue
    const film = toDetails(movie.data)
    const isSameYear = film.year !== null && Math.abs(film.year - year) <= 1
    const isSameDirector = film.directors.some((name) =>
      comparableTitle(director).includes(comparableTitle(name)),
    )
    if (isSameTitle(film.title, title) && (isSameYear || isSameDirector)) return film
  }
  return null
}

export async function getDetails(id: string): Promise<MovieDetails> {
  // The short plot is the default. The full one can give away the ending.
  const body = await requestOmdb({ i: id })
  // A well-formed ID that OMDb doesn't recognise.
  if (failureSchema.safeParse(body).success) throw new ServiceError('not_found', 'No such film')

  return toDetails(parseReply(detailsSchema, body))
}

function toDetails(movie: z.infer<typeof detailsSchema>): MovieDetails {
  return {
    ...toDetailedSummary(movie),
    plot: known(movie.Plot),
    runtimeMinutes: toNumber(movie.Runtime),
    certificate: known(movie.Rated),
    releaseDate: known(movie.Released),
    directors: toList(movie.Director),
    writers: toList(movie.Writer),
    actors: toList(movie.Actors),
    languages: toList(movie.Language),
    countries: toList(movie.Country),
    awards: known(movie.Awards),
    boxOffice: known(movie.BoxOffice),
    imdbVotes: toNumber(movie.imdbVotes.replaceAll(',', '')),
    otherRatings: movie.Ratings.filter(({ Source }) => Source !== 'Internet Movie Database').map(
      ({ Source, Value }) => ({ source: Source, value: Value }),
    ),
  }
}
