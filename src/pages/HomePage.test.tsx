import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '@/App'
import { starterCollection } from '@/models/collections'
import { genres } from '@/models/genres'
import { thirdMan } from '@/test/fixtures'

const film = (id: string, title: string) => ({
  id,
  title,
  year: 1999,
  posterUrl: null,
  rating: 8,
  genres: [],
})

const daily = { ...thirdMan, title: 'Film Of Today', directors: ['A Director'] }
const starterIds = starterCollection.movieIds.join(',')
const failWith = (code: string, status: number) => Response.json({ error: { code } }, { status })

/** Answers for single addresses. Everything else gets one film named after its list. */
let special: Map<string, () => Response | Promise<Response>>

beforeEach(() => {
  special = new Map()
  vi.mocked(fetch).mockImplementation(async (input) => {
    const url = new URL(String(input), 'http://localhost')
    if (url.pathname === '/api/movie') {
      return special.get('daily')?.() ?? Response.json(daily)
    }
    const ids = url.searchParams.get('ids') ?? ''
    const answer = special.get(ids)
    if (answer) return answer()
    const firstId = ids.split(',')[0] ?? ''
    return Response.json([film(firstId, `First of ${firstId}`)])
  })
})

const open = (path = '/') => {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
  return userEvent.setup()
}

const row = (name: string) => screen.findByRole('list', { name })

describe('Film of the day', () => {
  it('links to its own page', async () => {
    open()
    const link = await screen.findByRole('link', { name: /film of the day.*film of today/i })
    expect(link).toHaveAttribute('href', expect.stringMatching(/^\/movie\/tt\d+$/))
    expect(link).toHaveTextContent('A Director')
  })

  it('steps aside quietly when it cannot load', async () => {
    special.set('daily', () => failWith('unavailable', 502))
    open()
    await row('A good place to start')
    expect(screen.queryByText('Film of the day')).not.toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})

describe('Collections', () => {
  it('shows each collection as a named list of films', async () => {
    open()
    for (const name of ['A good place to start', 'Done in ninety minutes', 'Directed by women']) {
      expect(within(await row(name)).getByRole('link')).toBeInTheDocument()
    }
  })

  it('explains a failure in one row, leaves the others alone, and recovers', async () => {
    let attempts = 0
    special.set(starterIds, () =>
      attempts++ === 0
        ? failWith('rate_limited', 429)
        : Response.json([film('tt6751668', 'Parasite')]),
    )
    const user = open()
    expect(await screen.findByRole('alert')).toHaveTextContent(/today’s limit/i)
    expect(await row('Directed by women')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('link', { name: /parasite/i })).toBeInTheDocument()
  })

  it('tells the visitor when the server cannot be reached', async () => {
    special.set(starterIds, () => Promise.reject(new TypeError('Failed to fetch')))
    open()
    expect(await screen.findByRole('alert')).toHaveTextContent(/check your connection/i)
  })
})

describe('Browse by genre', () => {
  it('loads a genre only when it is chosen', async () => {
    const horror = genres.find((genre) => genre.title === 'Horror')
    const requested = () => vi.mocked(fetch).mock.calls.map(([url]) => decodeURIComponent(String(url)))
    const horrorUrl = `/api/movies?ids=${horror?.movieIds.join(',')}`

    const user = open()
    await row('Science fiction')
    expect(requested()).not.toContain(horrorUrl)

    await user.click(screen.getByRole('button', { name: 'Horror' }))
    // The old films stay, dimmed, until the new ones arrive.
    await screen.findByRole('heading', { name: `First of ${horror?.movieIds[0]}` })
    expect(await row('Horror')).toHaveTextContent(`First of ${horror?.movieIds[0]}`)
    expect(requested()).toContain(horrorUrl)
    expect(screen.getByRole('button', { name: 'Horror' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Thriller' })).toHaveAttribute('aria-pressed', 'false')
  })
})

describe('Recently viewed', () => {
  it('appears after opening a film and can be cleared', async () => {
    const user = open()
    await row('A good place to start')
    expect(screen.queryByRole('heading', { name: 'Recently viewed' })).not.toBeInTheDocument()

    await user.click(await screen.findByRole('link', { name: /film of the day/i }))
    const menu = screen.getByRole('navigation', { name: 'Main' })
    await user.click(within(menu).getByRole('link', { name: 'Home' }))
    expect(within(await row('Recently viewed')).getByText('Film Of Today', { selector: 'h3' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Clear list' }))
    await waitFor(() =>
      expect(screen.queryByRole('heading', { name: 'Recently viewed' })).not.toBeInTheDocument(),
    )
  })
})
