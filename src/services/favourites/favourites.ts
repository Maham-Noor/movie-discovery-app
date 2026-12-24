import type { MovieSummary } from '@/models/movie'

// Downloaded once someone signs in. Visitors without an account never need it.
const load = () => import('./firestoreFavourites')

export const favourites = {
  list: async (userId: string) => (await load()).list(userId),
  add: async (userId: string, movie: MovieSummary) => (await load()).add(userId, movie),
  remove: async (userId: string, movieId: string) => (await load()).remove(userId, movieId),
}
