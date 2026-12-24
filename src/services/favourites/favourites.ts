import type { MovieSummary } from '@/models/movie'
import { reportError } from '@/services/monitoring/reportError'

// Downloaded once someone signs in. Visitors without an account never need it.
const load = () => import('./firestoreFavourites')
type Store = Awaited<ReturnType<typeof load>>

async function run<T>(action: (store: Store) => Promise<T>) {
  try {
    return await action(await load())
  } catch (error) {
    // The security rules refused. Other failures are usually a lost connection.
    if ((error as { code?: unknown }).code === 'permission-denied') reportError(error)
    throw error
  }
}

export const favourites = {
  list: (userId: string) => run((store) => store.list(userId)),
  add: (userId: string, movie: MovieSummary) => run((store) => store.add(userId, movie)),
  remove: (userId: string, movieId: string) => run((store) => store.remove(userId, movieId)),
}
