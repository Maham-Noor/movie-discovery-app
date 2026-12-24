import type { Page } from '@playwright/test'
import type { MovieDetails, MovieSummary } from '../src/models/movie'
import type { RecommendationRequest } from '../src/models/recommendation'

const summary = (id: string, title: string, year: number): MovieSummary => ({
  id,
  title,
  year,
  posterUrl: null,
  rating: 7.8,
  genres: ['Comedy', 'Drama'],
})

export const thirdMan = summary('tt0041959', 'The Third Man', 1950)
export const francesHa = summary('tt2347569', 'Frances Ha', 2013)
export const charade = summary('tt0056923', 'Charade', 1963)

const details = (movie: MovieSummary): MovieDetails => ({
  ...movie,
  plot: 'A short description of the story.',
  runtimeMinutes: 104,
  certificate: 'PG',
  releaseDate: '01 Feb 1950',
  directors: ['Carol Reed'],
  writers: ['Graham Greene'],
  actors: ['Orson Welles', 'Joseph Cotten'],
  languages: ['English'],
  countries: ['United Kingdom'],
  awards: 'Won 1 Oscar.',
  boxOffice: null,
  imdbVotes: 197687,
  otherRatings: [{ source: 'Rotten Tomatoes', value: '99%' }],
})

/** Our own API only. Source files in src/services/api must still load. */
export const isApi = (url: URL) => url.pathname.startsWith('/api/')

/**
 * Answers our own API with fixed films, so tests give the same result every
 * time and use up no OMDb or Gemini requests. Returns what was asked of the AI.
 */
export async function mockApi(page: Page) {
  const asked: RecommendationRequest[] = []
  const films = [thirdMan, francesHa, charade]

  await page.route(isApi, async (route) => {
    const { pathname, searchParams } = new URL(route.request().url())
    switch (pathname) {
      case '/api/search': {
        const movies = films.filter(({ title }) =>
          title.toLowerCase().includes((searchParams.get('title') ?? '').toLowerCase()),
        )
        const total = movies.length
        return route.fulfill({
          json: { movies, total, page: 1, pageCount: total ? 1 : 0, exactTitleOnly: false },
        })
      }
      case '/api/movie': {
        const known = films.find(({ id }) => id === searchParams.get('id'))
        return route.fulfill({ json: details(known ?? thirdMan) })
      }
      case '/api/movies':
        return route.fulfill({
          json: searchParams
            .get('ids')!
            .split(',')
            .map((id, index) => summary(id, `Film number ${index + 1}`, 1990 + index)),
        })
      case '/api/recommend': {
        asked.push(route.request().postDataJSON())
        const picks = asked.length === 1 ? [francesHa, thirdMan] : [charade]
        return route.fulfill({
          json: {
            picks: picks.map((movie) => ({
              movie,
              runtimeMinutes: 86,
              reason: `${movie.title} suits that mood.`,
            })),
          },
        })
      }
    }
    return route.abort()
  })
  return asked
}
