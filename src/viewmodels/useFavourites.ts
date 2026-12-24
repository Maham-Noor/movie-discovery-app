import { createContext, useContext, useEffect, useRef } from 'react'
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

  const askToSignIn = () =>
    navigate(paths.login, { state: { from: pathname + search, reason: 'favourites' } })

  // Right after a page loads, nobody knows yet who is signed in. A tap in that
  // moment is remembered and acted on as soon as the answer is there.
  const isTapWaiting = useRef(false)
  useEffect(() => {
    if (!isTapWaiting.current || session.status === 'loading') return
    isTapWaiting.current = false
    if (session.status === 'signedIn') add(movie)
    else askToSignIn()
  })

  function toggle() {
    if (session.status === 'loading') {
      isTapWaiting.current = true
    } else if (session.status === 'signedOut') {
      askToSignIn()
    } else if (isFavourite) {
      remove(movie)
    } else {
      add(movie)
    }
  }

  return { isFavourite, toggle }
}
