import type { MovieSummary } from '@/models/movie'

/** Stands in for firestoreFavourites.ts, with each user's films in memory. */
const saved = new Map<string, MovieSummary[]>()
let nextFailure: string | null = null

const of = (userId: string) => saved.get(userId) ?? []

function begin() {
  const code = nextFailure
  nextFailure = null
  if (code) throw Object.assign(new Error(code), { code })
}

export const fakeFavourites = {
  of,
  set: (userId: string, movies: MovieSummary[]) => saved.set(userId, movies),
  failNextWith: (code: string) => {
    nextFailure = code
  },
  reset() {
    saved.clear()
    nextFailure = null
  },
}

export async function list(userId: string) {
  begin()
  return of(userId)
}

export async function add(userId: string, movie: MovieSummary) {
  begin()
  saved.set(userId, [movie, ...of(userId).filter(({ id }) => id !== movie.id)])
}

export async function remove(userId: string, movieId: string) {
  begin()
  saved.set(
    userId,
    of(userId).filter(({ id }) => id !== movieId),
  )
}
