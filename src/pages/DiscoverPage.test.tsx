import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation, useNavigate } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '@/App'
import type { MovieSearchResult } from '@/models/movie'

const film = (id: string, title: string) => ({
  id,
  title,
  year: 1979,
  posterUrl: null,
  rating: null,
  genres: [],
})

const found: MovieSearchResult = {
  movies: [film('tt0078748', 'Alien')],
  total: 25,
  page: 1,
  pageCount: 3,
  exactTitleOnly: false,
}

/** Answers each search. Other requests, such as collections, stay pending. */
let answerSearch: (params: URLSearchParams) => Response | Promise<Response>
const searches: string[] = []

beforeEach(() => {
  searches.length = 0
  answerSearch = (params) => Response.json({ ...found, page: Number(params.get('page')) })
  vi.mocked(fetch).mockImplementation(async (input) => {
    const url = new URL(String(input), 'http://localhost')
    if (url.pathname !== '/api/search') return new Promise<Response>(() => {})
    searches.push(url.search)
    return answerSearch(url.searchParams)
  })
})

/** Shows the address, and offers the browser's Back button. */
function Browser() {
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  return (
    <>
      <output data-testid="address">{pathname + search}</output>
      <button onClick={() => navigate(-1)}>Browser back</button>
    </>
  )
}

function open(...history: string[]) {
  render(
    <MemoryRouter initialEntries={history}>
      <App />
      <Browser />
    </MemoryRouter>,
  )
  return userEvent.setup()
}

const address = () => screen.getByTestId('address').textContent
const box = () => screen.getByRole('searchbox', { name: 'Film title' })
const resultsHeading = (name: RegExp) => screen.findByRole('heading', { level: 2, name })

describe('Searching', () => {
  it('waits for a pause in typing, then searches once and updates the address', async () => {
    const user = open('/discover')
    await user.type(box(), 'alien ')

    expect(await resultsHeading(/25 films match “alien”/)).toBeInTheDocument()
    expect(searches).toEqual(['?title=alien&page=1'])
    expect(address()).toBe('/discover?q=alien')
    // The space just typed is kept, so typing can simply carry on.
    expect(box()).toHaveValue('alien ')
  })

  it('searches at once on Enter, even for one letter', async () => {
    const user = open('/discover')
    await user.type(box(), 'M{Enter}')
    await waitFor(() => expect(searches).toEqual(['?title=M&page=1']))
  })

  it('opens a shared address with the box filled in', async () => {
    open('/discover?q=alien&page=2')
    expect(box()).toHaveValue('alien')
    expect(await screen.findByRole('link', { name: /alien/i })).toBeInTheDocument()
    expect(searches).toEqual(['?title=alien&page=2'])
  })

  it('clears the search and returns to the suggestions', async () => {
    const user = open('/discover?q=alien')
    await user.click(screen.getByRole('button', { name: 'Clear search' }))

    expect(address()).toBe('/discover')
    expect(box()).toHaveFocus()
    expect(screen.getByRole('list', { name: 'Example searches' })).toBeInTheDocument()
  })

  it('shows the right words in the box after going back', async () => {
    const user = open('/discover?q=alien', '/discover?q=batman')
    await user.clear(box())
    await user.type(box(), 'superman{Enter}')
    await user.click(screen.getByRole('button', { name: 'Browser back' }))

    expect(address()).toBe('/discover?q=alien')
    expect(box()).toHaveValue('alien')
  })

  it('ignores a slow answer to an earlier search', async () => {
    let answerSlowly: (response: Response) => void = () => {}
    answerSearch = (params) =>
      params.get('title') === 'slow'
        ? new Promise((resolve) => (answerSlowly = resolve))
        : Response.json({ ...found, movies: [film('tt0000002', 'Fast film')] })

    const user = open('/discover?q=slow')
    await user.clear(box())
    await user.type(box(), 'fast{Enter}')
    await screen.findByRole('link', { name: /fast film/i })

    answerSlowly(Response.json({ ...found, movies: [film('tt0000001', 'Slow film')] }))
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(screen.getByRole('link', { name: /fast film/i })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /slow film/i })).not.toBeInTheDocument()
  })
})

describe('Results', () => {
  it('moves between pages and puts focus back at the top of the results', async () => {
    const user = open('/discover?q=alien')
    const pages = within(await screen.findByRole('navigation', { name: 'Pages of results' }))
    expect(pages.getByRole('link', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page')

    await user.click(pages.getByRole('link', { name: 'Page 2' }))
    expect(address()).toBe('/discover?q=alien&page=2')
    await waitFor(() =>
      expect(screen.getByRole('link', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page'),
    )
    expect(await resultsHeading(/films match/)).toHaveFocus()
  })

  it('gives advice when nothing matches', async () => {
    answerSearch = () => Response.json({ ...found, movies: [], total: 0, pageCount: 0 })
    open('/discover?q=zzqqxx')
    expect(await resultsHeading(/no films match “zzqqxx”/i)).toBeInTheDocument()
    expect(screen.getByText(/check the spelling/i)).toBeInTheDocument()
  })

  it('leads back from a page that does not exist', async () => {
    answerSearch = () => Response.json({ ...found, movies: [], total: 0, page: 40, pageCount: 0 })
    open('/discover?q=alien&page=40')
    const link = await screen.findByRole('link', { name: 'Go to the first page' })
    expect(link).toHaveAttribute('href', '/discover?q=alien')
  })

  it('does not offer a retry when the search itself is too broad', async () => {
    answerSearch = () => Response.json({ error: { code: 'too_broad' } }, { status: 400 })
    open('/discover?q=a')
    expect(await screen.findByRole('alert')).toHaveTextContent(/too many films match/i)
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
  })
})

describe('Home search', () => {
  it('opens the results on the Discover page', async () => {
    const user = open('/')
    await user.type(box(), 'alien{Enter}')
    expect(address()).toBe('/discover?q=alien')
    expect(await resultsHeading(/25 films match/)).toBeInTheDocument()
  })
})
