import { useCallback } from 'react'
import { useAsync } from '@/hooks/useAsync'
import { searchMovies } from '@/services/api/movies'

/** Loads one page of films whose title matches `query`. */
export function useMovieSearch(query: string, page: number) {
  return useAsync(useCallback(() => searchMovies(query, page), [query, page]))
}
