import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { App } from '@/App'
import type { MovieDetails } from '@/models/movie'
import { thirdMan } from '@/test/fixtures'

const unknownEverything: MovieDetails = {
  ...thirdMan,
  title: 'Lost Film',
  year: null,
  posterUrl: null,
  rating: null,
  genres: [],
  plot: null,
  runtimeMinutes: null,
  certificate: null,
  releaseDate: null,
  directors: [],
  writers: [],
  actors: [],
  languages: [],
  countries: [],
  awards: null,
  boxOffice: null,
  imdbVotes: null,
  otherRatings: [],
}

const main = () => within(screen.getByRole('main'))

const openFilm = (id = 'tt0041959') =>
  render(
    <MemoryRouter initialEntries={[`/movie/${id}`]}>
      <App />
    </MemoryRouter>,
  )

const failWith = (code: string, status: number) => Response.json({ error: { code } }, { status })

describe('Film page', () => {
  it('announces loading, then shows the film and names the tab after it', async () => {
    vi.mocked(fetch).mockResolvedValue(Response.json(thirdMan))
    openFilm()
    expect(main().getByRole('status')).toHaveTextContent('Loading film')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'The Third Man' }),
    ).toBeInTheDocument()
    expect(vi.mocked(fetch).mock.calls[0]?.[0]).toBe('/api/movie?id=tt0041959')
    await waitFor(() => expect(document.title).toBe('The Third Man | Movie Discovery'))
    expect(screen.getByRole('img', { name: 'Poster for The Third Man' })).toBeInTheDocument()
    for (const text of ['1 hr 44 min', 'Carol Reed', 'Orson Welles, Joseph Cotten', '99%']) {
      expect(screen.getByText(text)).toBeInTheDocument()
    }
    expect(screen.getByText('Languages')).toBeInTheDocument()
    expect(screen.getByText('Country')).toBeInTheDocument()
  })

  it('leaves out every unknown fact instead of showing blanks', async () => {
    vi.mocked(fetch).mockResolvedValue(Response.json(unknownEverything))
    openFilm()
    await screen.findByRole('heading', { level: 1, name: 'Lost Film' })

    expect(screen.getByRole('main')).not.toHaveTextContent(/null|NaN|undefined|IMDb \(/)
    expect(screen.queryByRole('heading', { name: 'Details' })).not.toBeInTheDocument()
    expect(screen.getByText(/no plot summary/i)).toBeInTheDocument()
  })

  it('points to search when the film does not exist', async () => {
    vi.mocked(fetch).mockResolvedValue(failWith('not_found', 404))
    openFilm('tt9999999')
    expect(
      await screen.findByRole('heading', { level: 1, name: /can’t find this film/i }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Search for a film' })).toHaveAttribute(
      'href',
      '/discover',
    )
  })

  it('recovers from a temporary problem', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(failWith('unavailable', 502))
      .mockResolvedValueOnce(Response.json(thirdMan))
    openFilm()
    await userEvent.click(await screen.findByRole('button', { name: 'Try again' }))
    expect(
      await screen.findByRole('heading', { level: 1, name: 'The Third Man' }),
    ).toBeInTheDocument()
  })
})
