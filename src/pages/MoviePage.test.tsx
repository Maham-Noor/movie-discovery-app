import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { App } from '@/App'
import type { MovieDetails } from '@/models/movie'

const thirdMan: MovieDetails = {
  id: 'tt0041959',
  title: 'The Third Man',
  year: 1950,
  posterUrl: 'https://example.com/poster.jpg',
  rating: 8.1,
  genres: ['Drama', 'Mystery'],
  plot: 'A novelist arrives in Vienna.',
  runtimeMinutes: 104,
  certificate: 'Approved',
  releaseDate: '01 Feb 1950',
  directors: ['Carol Reed'],
  writers: ['Graham Greene'],
  actors: ['Orson Welles', 'Joseph Cotten'],
  languages: ['English', 'German'],
  countries: ['United Kingdom'],
  awards: 'Won 1 Oscar.',
  boxOffice: '$1,067,364',
  imdbVotes: 197687,
  otherRatings: [{ source: 'Rotten Tomatoes', value: '99%' }],
}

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
    expect(screen.getByRole('status')).toHaveTextContent('Loading film')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'The Third Man' }),
    ).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledWith('/api/movie?id=tt0041959')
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
