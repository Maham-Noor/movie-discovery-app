import { useSyncExternalStore } from 'react'
import { recentMovies } from '@/services/recentMovies'

/** Films opened on this device. Updates by itself when the list changes. */
export function useRecentMovies() {
  const movies = useSyncExternalStore(recentMovies.subscribe, recentMovies.get)
  return { movies, clear: recentMovies.clear }
}
