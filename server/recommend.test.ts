import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { POST } from '../api/recommend'
import type { RecommendationRequest, RecommendationResult } from '../src/models/recommendation'
import { clearOmdbCache } from './omdb'
import { clearRateLimits } from './visitors'

const KEY = 'secret-gemini-key'

const film = (Title: string, Year: string, more = {}) => ({
  imdbID: `tt${String(1000000 + Title.length * 7919 + Number(Year))}`,
  Title,
  Year,
  Poster: 'N/A',
  Genre: 'Comedy, Drama',
  imdbRating: '7.5',
  Rated: 'R',
  Released: 'N/A',
  Runtime: '90 min',
  Director: 'A Director',
  Writer: 'N/A',
  Actors: 'N/A',
  Plot: 'N/A',
  Language: 'English',
  Country: 'N/A',
  Awards: 'N/A',
  Ratings: [],
  imdbVotes: '1,000',
  ...more,
})

const proposal = (title: string, year: number, director = 'Someone Else') => ({
  title,
  year,
  director,
  reason: `Why ${title} fits.`,
})

const answer = (films: unknown[], limits = {}) =>
  Response.json({
    status: 'completed',
    steps: [
      { type: 'thought' },
      { type: 'model_output', content: [{ text: JSON.stringify({ films, limits }) }] },
    ],
  })
const failure = (status: number, code: string) => Response.json({ error: { code } }, { status })

/** Gemini's replies, in order. The last one repeats. */
let gemini: (() => Response | Promise<Response>)[]
/** Films OMDb knows, by the title it is asked for. */
let omdb: Record<string, unknown>
const asked: { model: string; input: string }[] = []
const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  gemini = []
  omdb = {}
  asked.length = 0
  vi.stubEnv('OMDB_API_KEY', 'omdb-key')
  vi.stubEnv('GEMINI_API_KEY', KEY)
  vi.stubGlobal('fetch', fetchMock)
  for (const method of ['error', 'warn', 'info'] as const) {
    vi.spyOn(console, method).mockImplementation(() => {})
  }
  fetchMock.mockImplementation(async (input, init) => {
    const url = new URL(String(input))
    if (url.hostname === 'www.omdbapi.com') {
      const found = omdb[url.searchParams.get('t') ?? '']
      if (found instanceof Response) return found.clone()
      return Response.json(found ?? { Response: 'False', Error: 'Movie not found!' })
    }
    asked.push(JSON.parse(String(init?.body)))
    return (gemini.length > 1 ? gemini.shift()! : gemini[0]!)()
  })
})

afterEach(() => {
  clearOmdbCache()
  clearRateLimits()
  fetchMock.mockReset()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

function post(changes: Partial<RecommendationRequest> = {}, headers = {}) {
  const body = { request: 'something funny', earlier: [], seen: [], favourites: [], ...changes }
  return POST(
    new Request('http://localhost/api/recommend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
    }),
  )
}

const picks = async (response: Response) => ((await response.json()) as RecommendationResult).picks
const titles = async (response: Response) =>
  (await picks(response)).map(({ movie }) => movie.title)

describe('Checking what the AI suggests', () => {
  it('uses facts from OMDb and only the reason from the AI', async () => {
    gemini = [() => answer([proposal('Frances Ha', 2012)])]
    omdb = { 'Frances Ha': film('Frances Ha', '2013', { Runtime: '86 min' }) }
    const response = await post()

    expect(response.headers.get('Cache-Control')).toBe('no-store')
    expect(await picks(response)).toEqual([
      {
        movie: expect.objectContaining({ title: 'Frances Ha', year: 2013, rating: 7.5 }),
        runtimeMinutes: 86,
        reason: 'Why Frances Ha fits.',
      },
    ])
  })

  it('drops films that do not exist or are a different film', async () => {
    gemini = [
      () => answer([proposal('Invented', 2001), proposal('Solaris', 1972), proposal('Rushmore', 1998)]),
    ]
    omdb = { Solaris: film('Solaris', '2002'), Rushmore: film('Rushmore', '1998') }
    expect(await titles(await post())).toEqual(['Rushmore'])
  })

  it('accepts a later release year when the director matches', async () => {
    gemini = [() => answer([proposal('Thesis', 1996, 'Alejandro Amenabar')], { minYear: 1990, maxYear: 1999 })]
    omdb = { Thesis: film('Thesis', '2016', { Director: 'Alejandro Amenábar' }) }
    expect(await titles(await post())).toEqual(['Thesis'])
  })

  it('enforces the limits the visitor asked for', async () => {
    gemini = [
      () =>
        answer([proposal('Long', 1985), proposal('Short', 1985), proposal('New', 2020), proposal('Unknown', 1985)], {
          maxMinutes: 99,
          maxYear: 1989,
        }),
    ]
    omdb = {
      Long: film('Long', '1985', { Runtime: '140 min' }),
      Short: film('Short', '1985'),
      New: film('New', '2020'),
      Unknown: film('Unknown', '1985', { Runtime: 'N/A' }),
    }
    expect(await titles(await post())).toEqual(['Short'])
  })

  it('never repeats films already seen or in favourites', async () => {
    gemini = [() => answer([proposal('Amélie', 2001), proposal('Up', 2009), proposal('Babe', 1995)])]
    omdb = { Amélie: film('Amélie', '2001'), Up: film('Up', '2009'), Babe: film('Babe', '1995') }
    expect(await titles(await post({ seen: ['AMELIE'], favourites: ['Up'] }))).toEqual(['Babe'])
    expect(asked[0]!.input).toContain('Already suggested:\n- "AMELIE"')
  })

  it('answers with no films when nothing suits', async () => {
    gemini = [() => answer([])]
    const response = await post()
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ picks: [] })
  })

  it('reports an OMDb failure instead of claiming nothing fits', async () => {
    gemini = [() => answer([proposal('Up', 2009)])]
    omdb = { Up: Response.json({ Response: 'False', Error: 'Request limit reached!' }, { status: 401 }) }
    const response = await post()
    expect(await response.json()).toEqual({ error: { code: 'rate_limited' } })
  })
})

describe('When Gemini misbehaves', () => {
  it.each([
    ['is busy', () => failure(503, 'service_unavailable')],
    ['is over its limit', () => failure(429, 'too_many_requests')],
    ['sends broken JSON', () => Response.json({ status: 'completed', steps: [{ type: 'model_output', content: [{ text: '{"films": [' }] }] })],
    ['sends the wrong shape', () => answer([{ title: 'Up' }])],
    ['is cut off', () => Response.json({ status: 'incomplete', steps: [] })],
    ['cannot be reached', () => Promise.reject(new Error('network'))],
  ])('asks another model when the first %s', async (_, reply) => {
    gemini = [reply, () => answer([proposal('Up', 2009)])]
    omdb = { Up: film('Up', '2009') }
    expect(await titles(await post())).toEqual(['Up'])
    expect(new Set(asked.map(({ model }) => model)).size).toBe(2)
  })

  it('says it is busy when every model fails', async () => {
    gemini = [() => failure(503, 'service_unavailable')]
    const response = await post()
    expect(response.status).toBe(503)
    expect(await response.json()).toEqual({ error: { code: 'ai_busy' } })
    expect(asked).toHaveLength(3)
  })

  it('does not ask again when the request was refused', async () => {
    gemini = [() => failure(400, 'safety')]
    expect(await (await post()).json()).toEqual({ error: { code: 'ai_refused' } })
    expect(asked).toHaveLength(1)
  })

  it.each(['', 'wrong'])('never reveals the key when it is missing or rejected', async (key) => {
    vi.stubEnv('GEMINI_API_KEY', key)
    gemini = [() => failure(401, 'authentication')]
    const response = await post()
    const text = await response.text()
    expect(JSON.parse(text)).toEqual({ error: { code: 'not_configured' } })
  })

  it('sends the key in a header, never in the address or the logs', async () => {
    gemini = [() => failure(503, 'service_unavailable')]
    await post()
    const [url, init] = fetchMock.mock.calls[0]!
    expect(String(url)).not.toContain(KEY)
    expect(init?.headers).toMatchObject({ 'x-goog-api-key': KEY })
    const logged = [vi.mocked(console.error), vi.mocked(console.warn)].flatMap((log) => log.mock.calls)
    expect(logged.map(String).join()).not.toContain(KEY)
  })
})

describe('Who may ask', () => {
  it.each([
    { request: '   ' },
    { request: 'x'.repeat(301) },
    { earlier: Array(6).fill('x') },
    { favourites: Array(13).fill('x') },
    { seen: 'Up' as unknown as string[] },
  ])('rejects a bad request without asking Gemini', async (changes) => {
    const response = await post(changes)
    expect(response.status).toBe(400)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('rejects anything that is not JSON', async () => {
    expect((await post({}, { 'Content-Type': 'text/plain' })).status).toBe(400)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it.each(['DE', 'GB', 'CH', 'NO', 'RE'])('sends nothing to Google from %s', async (country) => {
    const response = await post({}, { 'x-vercel-ip-country': country })
    expect(response.status).toBe(403)
    expect(await response.json()).toEqual({ error: { code: 'ai_not_in_region' } })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('slows down one visitor without affecting others', async () => {
    gemini = [() => answer([])]
    const from = (ip: string) => post({}, { 'x-real-ip': ip, 'x-vercel-ip-country': 'PK' })
    for (let count = 0; count < 6; count += 1) expect((await from('1.1.1.1')).status).toBe(200)
    expect((await from('1.1.1.1')).status).toBe(503)
    expect((await from('2.2.2.2')).status).toBe(200)
  })
})
