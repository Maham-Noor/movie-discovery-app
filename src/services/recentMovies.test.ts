import { beforeEach, describe, expect, it, vi } from 'vitest'

const film = (number: number) => ({
  id: `tt${number}`,
  title: `Film ${number}`,
  year: 2000,
  posterUrl: null,
  rating: null,
  genres: [],
})

/** A fresh copy of the module, as after reloading the page. */
async function reload() {
  vi.resetModules()
  return (await import('./recentMovies')).recentMovies
}

beforeEach(() => localStorage.clear())

describe('recentMovies', () => {
  it('keeps the newest first, without repeats, and survives a reload', async () => {
    const recent = await reload()
    recent.add(film(1))
    recent.add(film(2))
    recent.add(film(1))
    expect((await reload()).get().map((movie) => movie.id)).toEqual(['tt1', 'tt2'])
  })

  it('keeps only the last 12', async () => {
    const recent = await reload()
    for (let number = 1; number <= 15; number++) recent.add(film(number))
    expect(recent.get()).toHaveLength(12)
    expect(recent.get()[0]?.id).toBe('tt15')
  })

  it.each(['not json', '{"id":1}', '[null, 5, {"id": 1}]'])(
    'ignores damaged data (%s)',
    async (stored) => {
      localStorage.setItem('recent-movies', stored)
      expect((await reload()).get()).toEqual([])
    },
  )
})
