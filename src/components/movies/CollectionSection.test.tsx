import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { App } from '@/App'

const parasite = {
  id: 'tt6751668',
  title: 'Parasite',
  year: 2019,
  posterUrl: null,
  rating: 8.5,
  genres: [],
}

const renderDiscover = () =>
  render(
    <MemoryRouter initialEntries={['/discover']}>
      <App />
    </MemoryRouter>,
  )

const main = () => within(screen.getByRole('main'))

describe('Discover collection', () => {
  it('announces loading, then shows the films', async () => {
    let answer: (response: Response) => void = () => {}
    vi.mocked(fetch).mockReturnValue(new Promise((resolve) => (answer = resolve)))
    renderDiscover()
    expect(main().getByRole('status')).toHaveTextContent('Loading films')

    answer(Response.json([parasite]))
    expect(await screen.findByRole('link', { name: /parasite/i })).toBeInTheDocument()
    expect(main().queryByRole('status')).not.toBeInTheDocument()
  })

  it('explains a failure and recovers when trying again', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(Response.json({ error: { code: 'rate_limited' } }, { status: 429 }))
      .mockResolvedValueOnce(Response.json([parasite]))
    renderDiscover()
    expect(await screen.findByRole('alert')).toHaveTextContent(/today’s limit/i)

    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('link', { name: /parasite/i })).toBeInTheDocument()
  })

  it('tells the visitor when the server cannot be reached', async () => {
    vi.mocked(fetch).mockRejectedValue(new TypeError('Failed to fetch'))
    renderDiscover()
    expect(await screen.findByRole('alert')).toHaveTextContent(/check your connection/i)
  })
})
