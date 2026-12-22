import type { MovieSearchResult, MovieSummary } from '@/models/movie'
import { getJson } from './client'

export function searchMovies(title: string, page = 1) {
  return getJson<MovieSearchResult>(
    `/api/search?${new URLSearchParams({ title, page: String(page) })}`,
  )
}

export function getMovies(ids: string[]) {
  return getJson<MovieSummary[]>(`/api/movies?${new URLSearchParams({ ids: ids.join(',') })}`)
}
