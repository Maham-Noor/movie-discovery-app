import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { useAsync, type AsyncState } from '@/hooks/useAsync'
import type { MovieSummary } from '@/models/movie'
import { favourites } from '@/services/favourites/favourites'
import { notices } from './notices'
import { FavouritesContext, type FavouritesContextValue } from './useFavourites'
import { useSession } from './useSession'

/** What changed since the list was loaded: a film if added, null if removed. */
type Changes = ReadonlyMap<string, MovieSummary | null>
const NO_CHANGES: Changes = new Map()

function withChange(changes: Changes, id: string, change: MovieSummary | null | undefined) {
  const next = new Map(changes)
  // Deleting first moves the film to the end, which keeps the newest last.
  next.delete(id)
  if (change !== undefined) next.set(id, change)
  return next
}

function applyChanges(saved: MovieSummary[], changes: Changes) {
  const added = [...changes.values()].filter((movie) => movie !== null).reverse()
  return [...added, ...saved.filter((movie) => !changes.has(movie.id))]
}

/** Loads the signed-in user's favourites and shares them with the whole app. */
export function FavouritesProvider({ children }: { children: ReactNode }) {
  const { session } = useSession()
  const userId = session.status === 'signedIn' ? session.user.id : null
  const { state: saved, retry } = useAsync(
    useCallback(
      () => (userId ? favourites.list(userId) : Promise.resolve<MovieSummary[]>([])),
      [userId],
    ),
  )

  // Changes belong to one user. After switching accounts they no longer count.
  const [edits, setEdits] = useState({ userId, changes: NO_CHANGES })
  const changes = edits.userId === userId ? edits.changes : NO_CHANGES
  const lastWrites = useRef(new Map<string, Promise<void>>())

  const value = useMemo<FavouritesContextValue>(() => {
    // `previous` is ignored on purpose: it could be another user's list.
    const state: AsyncState<MovieSummary[]> =
      saved.status === 'success'
        ? { status: 'success', data: applyChanges(saved.data, changes) }
        : saved.status === 'error'
          ? saved
          : { status: 'loading' }
    const ids = new Set(state.status === 'success' ? state.data.map((movie) => movie.id) : [])

    const setChange = (id: string, change: MovieSummary | null | undefined) =>
      setEdits((current) => ({
        userId,
        changes: withChange(current.userId === userId ? current.changes : NO_CHANGES, id, change),
      }))

    /** Shows the change at once, saves it, and takes it back if that fails. */
    function change(movie: MovieSummary, next: MovieSummary | null, onUndo?: () => void) {
      if (!userId) return
      const { id, title } = movie
      const before = changes.get(id)
      setChange(id, next)
      if (onUndo) notices.show(`Removed ${title}`, { label: 'Undo', run: onUndo })

      // Quick taps are saved one after another, so the last one wins.
      const key = `${userId}/${id}`
      const write = (lastWrites.current.get(key) ?? Promise.resolve())
        .then(() => (next ? favourites.add(userId, next) : favourites.remove(userId, id)))
        .catch(() => {
          if (lastWrites.current.get(key) !== write) return
          setChange(id, before)
          notices.show(
            `Couldn’t ${next ? 'save' : 'remove'} ${title}. Check your connection and try again.`,
          )
        })
      lastWrites.current.set(key, write)
    }

    const add = (movie: MovieSummary) => change(movie, movie)
    return {
      state,
      has: (movieId) => changes.has(movieId) ? Boolean(changes.get(movieId)) : ids.has(movieId),
      add,
      remove: (movie) => change(movie, null, () => add(movie)),
      retry,
    }
  }, [saved, changes, userId, retry])

  return <FavouritesContext value={value}>{children}</FavouritesContext>
}
