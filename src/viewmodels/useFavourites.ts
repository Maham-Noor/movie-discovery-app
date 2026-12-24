import { createContext, useContext } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import type { AsyncState } from '@/hooks/useAsync'
import type { MovieSummary } from '@/models/movie'
import { paths } from '@/routes/paths'
import { useSession } from './useSession'

export interface FavouritesContextValue {
  /** Newest first. Changes show here at once, before they are saved. */
  state: AsyncState<MovieSummary[]>
  has: (movieId: string) => boolean
  add: (movie: MovieSummary) => void
  remove: (movie: MovieSummary) => void
  retry: () => void
}

export const FavouritesContext = createContext<FavouritesContextValue | null>(null)

export function useFavourites() {
  const value = useContext(FavouritesContext)
  if (!value) throw new Error('useFavourites needs a <FavouritesProvider> above it')
  return value
}

/** One film's heart button. Visitors without an account sign in first. */
export function useFavouriteToggle(movie: MovieSummary) {
  const { has, add, remove } = useFavourites()
  const { session } = useSession()
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const isFavourite = has(movie.id)

  function toggle() {
    if (session.status !== 'signedIn') {
      navigate(paths.login, { state: { from: pathname + search, reason: 'favourites' } })
    } else if (isFavourite) {
      remove(movie)
    } else {
      add(movie)
    }
  }

  return { isFavourite, toggle }
}
