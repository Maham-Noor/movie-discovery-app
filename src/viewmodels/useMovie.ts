import { useCallback } from 'react'
import { useAsync } from '@/hooks/useAsync'
import { getMovie } from '@/services/api/movies'

/** Loads everything known about one film. */
export function useMovie(id: string) {
  return useAsync(useCallback(() => getMovie(id), [id]))
}
