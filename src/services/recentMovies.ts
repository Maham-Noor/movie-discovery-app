import type { MovieSummary } from '@/models/movie'

const STORAGE_KEY = 'recent-movies'
const MAX_MOVIES = 12
const NONE: MovieSummary[] = []

function isMovieSummary(value: unknown): value is MovieSummary {
  const movie = value as MovieSummary | null
  return (
    typeof movie === 'object' &&
    movie !== null &&
    typeof movie.id === 'string' &&
    typeof movie.title === 'string' &&
    Array.isArray(movie.genres)
  )
}

/** Stored data may be old, edited or blocked by the browser: trust nothing. */
function read(): MovieSummary[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(stored) ? stored.filter(isMovieSummary) : NONE
  } catch {
    return NONE
  }
}

let movies: MovieSummary[] | null = null
const listeners = new Set<() => void>()

function save(next: MovieSummary[]) {
  movies = next
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Private browsing can refuse storage. The list then lasts until reload.
  }
  listeners.forEach((notify) => notify())
}

/** Films opened on this device, newest first. They never leave the browser. */
export const recentMovies = {
  get: () => (movies ??= read()),

  add({ id, title, year, posterUrl, rating, genres }: MovieSummary) {
    const others = recentMovies.get().filter((movie) => movie.id !== id)
    save([{ id, title, year, posterUrl, rating, genres }, ...others].slice(0, MAX_MOVIES))
  },

  clear: () => save(NONE),

  subscribe(notify: () => void) {
    listeners.add(notify)
    return () => {
      listeners.delete(notify)
    }
  },
}
