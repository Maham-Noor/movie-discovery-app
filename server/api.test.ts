import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GET as getMovie } from '../api/movie'
import { GET as getMovies } from '../api/movies'
import { GET as search } from '../api/search'
import { clearOmdbCache } from './omdb'

const KEY = 'secret-key'

const film = {
  imdbID: 'tt0041959',
  Title: 'The Third Man',
  Year: '1950',
  Poster: 'http://example.com/poster.jpg',
}
const details = { ...film, Genre: 'Drama, Film-Noir', imdbRating: '8.1', Response: 'True' }
const failure = (Error: string) => ({ Response: 'False', Error })

const omdb = vi.fn<(url: string) => Promise<Response>>()
const omdbReplies = (body: unknown, status = 200) =>
  omdb.mockImplementation(async () => Response.json(body, { status }))

const call = (handler: typeof search, query: string) =>
  handler(new Request(`http://localhost/api/x?${query}`))

beforeEach(() => {
  vi.stubEnv('OMDB_API_KEY', KEY)
  vi.stubGlobal('fetch', omdb)
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  omdb.mockReset()
  clearOmdbCache()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

describe('GET /api/search', () => {
  it('returns tidy films, without duplicates, and a page count', async () => {
    omdbReplies({ Search: [film, film], totalResults: '21', Response: 'True' })
    const response = await call(search, 'title=third%20man&page=2')

    expect(await response.json()).toEqual({
      movies: [
        {
          id: 'tt0041959',
          title: 'The Third Man',
          year: 1950,
          posterUrl: 'https://example.com/poster.jpg',
          rating: null,
          genres: [],
        },
      ],
      total: 21,
      page: 2,
      pageCount: 3,
      exactTitleOnly: false,
    })
    expect(response.headers.get('Cache-Control')).toContain('s-maxage=86400')
  })

  it('treats "not found" as an empty result, not an error', async () => {
    omdbReplies(failure('Movie not found!'))
    const response = await call(search, 'title=zzqqxx')
    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ movies: [], total: 0 })
  })

  it.each(['', 'title=%20', 'title=alien&page=0', 'title=alien&page=101', 'title=alien&page=x'])(
    'rejects a bad query (%s) without spending an OMDb request',
    async (query) => {
      const response = await call(search, query)
      expect(response.status).toBe(400)
      expect(omdb).not.toHaveBeenCalled()
    },
  )

  it('finds a very short title by looking for an exact match', async () => {
    omdb.mockImplementation(async (url) =>
      Response.json(
        url.includes('&t=') || url.includes('?t=')
          ? { ...details, Title: 'Up' }
          : failure('Too many results.'),
      ),
    )
    const response = await call(search, 'title=up')
    expect(await response.json()).toMatchObject({
      movies: [{ title: 'Up', rating: 8.1 }],
      exactTitleOnly: true,
    })
  })

  it('does not trust a guess that is a different film', async () => {
    omdb.mockImplementation(async (url) =>
      Response.json(url.includes('?t=') ? details : failure('Too many results.')),
    )
    const response = await call(search, 'title=a')
    expect(await response.json()).toEqual({ error: { code: 'too_broad' } })
  })

  it.each([
    ['too_broad', 400, failure('Too many results.'), 200],
    ['rate_limited', 429, failure('Request limit reached!'), 401],
    ['not_configured', 500, failure('Invalid API key!'), 401],
    ['unavailable', 502, { surprise: true }, 200],
    ['unavailable', 502, {}, 503],
  ])('reports %s with status %i', async (code, status, body, omdbStatus) => {
    omdbReplies(body, omdbStatus)
    const response = await call(search, 'title=alien')
    expect(response.status).toBe(status)
    expect(await response.json()).toEqual({ error: { code } })
    expect(response.headers.get('Cache-Control')).toBe('no-store')
  })

  it('says so when no key is set up', async () => {
    vi.stubEnv('OMDB_API_KEY', '')
    const response = await call(search, 'title=alien')
    expect(await response.json()).toEqual({ error: { code: 'not_configured' } })
  })

  it('never reveals the key, even when the network error contains it', async () => {
    omdb.mockRejectedValue(new Error(`failed: https://www.omdbapi.com/?apikey=${KEY}`))
    const response = await call(search, 'title=alien')

    expect(omdb.mock.calls[0]?.[0]).toContain(KEY)
    expect(await response.text()).not.toContain(KEY)
    const logged = vi.mocked(console.error).mock.calls.flat()
    expect(logged.map((item) => (item instanceof Error ? item.stack : item)).join()).not.toContain(
      KEY,
    )
  })
})

describe('GET /api/movies', () => {
  it('adds the rating and genres', async () => {
    omdbReplies(details)
    const response = await call(getMovies, 'ids=tt0041959')
    expect(await response.json()).toMatchObject([{ rating: 8.1, genres: ['Drama', 'Film-Noir'] }])
  })

  it('turns "N/A" into empty values', async () => {
    omdbReplies({ ...details, Poster: 'N/A', Genre: 'N/A', imdbRating: 'N/A' })
    const response = await call(getMovies, 'ids=tt0041959')
    expect(await response.json()).toMatchObject([{ posterUrl: null, rating: null, genres: [] }])
  })

  it('still returns the other films when one lookup fails', async () => {
    omdb.mockImplementation(async (url) =>
      Response.json(url.includes('tt9999999') ? failure('Incorrect IMDb ID.') : details),
    )
    const response = await call(getMovies, 'ids=tt9999999,tt0041959')
    expect(await response.json()).toHaveLength(1)
  })

  it.each(['', 'ids=', 'ids=abc', `ids=${Array(13).fill('tt0041959').join()}`])(
    'rejects a bad list (%s)',
    async (query) => {
      expect((await call(getMovies, query)).status).toBe(400)
      expect(omdb).not.toHaveBeenCalled()
    },
  )
})

describe('GET /api/movie', () => {
  const full = {
    ...details,
    Rated: 'Approved',
    Released: '01 Feb 1950',
    Runtime: '104 min',
    Director: 'Carol Reed',
    Writer: 'Graham Greene, Alexander Korda',
    Actors: 'Orson Welles, Joseph Cotten',
    Plot: 'A novelist arrives in Vienna.',
    Language: 'English, German',
    Country: 'United Kingdom',
    Awards: 'Won 1 Oscar.',
    Ratings: [
      { Source: 'Internet Movie Database', Value: '8.1/10' },
      { Source: 'Rotten Tomatoes', Value: '99%' },
    ],
    imdbVotes: '197,687',
    BoxOffice: '$1,067,364',
  }

  it('turns text into lists and numbers, and keeps the IMDb score once', async () => {
    omdbReplies(full)
    expect(await (await call(getMovie, 'id=tt0041959')).json()).toMatchObject({
      title: 'The Third Man',
      rating: 8.1,
      runtimeMinutes: 104,
      writers: ['Graham Greene', 'Alexander Korda'],
      imdbVotes: 197687,
      otherRatings: [{ source: 'Rotten Tomatoes', value: '99%' }],
    })
  })

  it('handles a film OMDb knows almost nothing about', async () => {
    const blank = Object.fromEntries(Object.keys(full).map((key) => [key, 'N/A']))
    // JSON leaves out undefined values, just as OMDb leaves out BoxOffice.
    omdbReplies({ ...blank, ...film, Ratings: [], BoxOffice: undefined })
    expect(await (await call(getMovie, 'id=tt0041959')).json()).toMatchObject({
      plot: null,
      runtimeMinutes: null,
      certificate: null,
      directors: [],
      boxOffice: null,
      imdbVotes: null,
      otherRatings: [],
    })
  })

  it('separates an unknown film from a badly written ID', async () => {
    omdbReplies(failure('Incorrect IMDb ID.'))
    expect((await call(getMovie, 'id=tt9999999')).status).toBe(404)
    expect((await call(getMovie, 'id=nope')).status).toBe(400)
    expect((await call(getMovie, '')).status).toBe(400)
  })
})

describe('Punctuation', () => {
  it('turns OMDb’s HTML codes back into characters', async () => {
    omdbReplies({ ...details, Title: 'Dan O&apos;Bannon &amp; the &quot;Alien&quot;' })
    const response = await call(getMovies, 'ids=tt0041959')
    expect(await response.json()).toMatchObject([{ title: 'Dan O\'Bannon & the "Alien"' }])
  })
})

describe('Server cache', () => {
  it('looks each film up only once a day', async () => {
    omdbReplies(details)
    await call(getMovies, 'ids=tt0041959')
    await call(getMovies, 'ids=tt0041959')
    expect(omdb).toHaveBeenCalledTimes(1)

    vi.useFakeTimers({ now: Date.now() + 25 * 60 * 60 * 1000, toFake: ['Date'] })
    await call(getMovies, 'ids=tt0041959')
    vi.useRealTimers()
    expect(omdb).toHaveBeenCalledTimes(2)
  })

  it('does not remember failures', async () => {
    omdbReplies({}, 503)
    await call(getMovies, 'ids=tt0041959')
    omdbReplies(details)
    expect((await call(getMovies, 'ids=tt0041959')).status).toBe(200)
  })
})
