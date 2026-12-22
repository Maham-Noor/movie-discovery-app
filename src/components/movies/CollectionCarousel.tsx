import { ErrorMessage } from '@/components/common/ErrorMessage'
import type { Collection } from '@/models/collections'
import { cn } from '@/utils/cn'
import { useCollection } from '@/viewmodels/useCollection'
import { MovieCarousel, MovieCarouselSkeleton } from './MovieCarousel'

/** Loads a collection and shows it as a sideways row. */
export function CollectionCarousel({ collection }: { collection: Collection }) {
  const { state, retry } = useCollection(collection)

  if (state.status === 'error') {
    return (
      <div className="container-page pt-4 pb-6">
        <ErrorMessage error={state.error} onRetry={retry} />
      </div>
    )
  }

  const movies = state.status === 'success' ? state.data : state.previous
  if (!movies) return <MovieCarouselSkeleton />
  return (
    <div
      aria-busy={state.status === 'loading'}
      className={cn('transition-opacity duration-300', state.status === 'loading' && 'opacity-40')}
    >
      {/* A new key returns to the start of the row when the films change. */}
      <MovieCarousel
        key={movies.map((movie) => movie.id).join()}
        movies={movies}
        label={collection.title}
      />
    </div>
  )
}
