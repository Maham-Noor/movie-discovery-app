import { useCallback } from 'react'
import { useAsync } from '@/hooks/useAsync'
import type { Collection } from '@/models/collections'
import { getMovies } from '@/services/api/movies'

/** Loads the films in a hand-picked collection. */
export function useCollection({ movieIds }: Collection) {
  return useAsync(useCallback(() => getMovies(movieIds), [movieIds]))
}
