import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppProviders } from '@/AppProviders'
import type { MovieSummary } from '@/models/movie'
import { MovieCard } from './MovieCard'
import { Poster } from './Poster'

const movie: MovieSummary = {
  id: 'tt0041959',
  title: 'The Third Man',
  year: 1950,
  posterUrl: 'https://example.com/poster.jpg',
  rating: 8.1,
  genres: ['Drama'],
}

const renderCard = (changes: Partial<MovieSummary> = {}) =>
  render(
    <MemoryRouter>
      <AppProviders>
        <MovieCard movie={{ ...movie, ...changes }} />
      </AppProviders>
    </MemoryRouter>,
  )

describe('MovieCard', () => {
  it('links to the film and shows its title, year and rating', () => {
    renderCard()
    const link = screen.getByRole('link', { name: /the third man/i })
    expect(link).toHaveAttribute('href', '/movie/tt0041959')
    expect(link).toHaveTextContent('1950')
    expect(link).toHaveTextContent('IMDb rating 8.1 out of 10')
  })

  it('leaves out details OMDb does not have', () => {
    renderCard({ year: null, rating: null })
    expect(screen.getByRole('link')).not.toHaveTextContent(/1950|rating|null/i)
  })
})

describe('Poster', () => {
  it('shows a lettered cover when there is no artwork', () => {
    render(<Poster title="The Third Man" url={null} alt="Poster for The Third Man" />)
    const cover = screen.getByRole('img', { name: 'Poster for The Third Man' })
    expect(cover).toHaveTextContent('The Third Man')
  })

  it('switches to the lettered cover when the image fails, then recovers for a new film', () => {
    const { rerender } = render(<Poster title="Alien" url="/broken.jpg" alt="Poster for Alien" />)
    fireEvent.error(screen.getByRole('img'))
    expect(screen.getByRole('img')).toHaveTextContent('Alien')

    rerender(<Poster title="Moonlight" url="/fine.jpg" alt="Poster for Moonlight" />)
    expect(screen.getByRole('img')).toHaveAttribute('src', '/fine.jpg')
  })
})
