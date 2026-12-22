import { ErrorMessage } from '@/components/common/ErrorMessage'
import { SectionHeading } from '@/components/common/SectionHeading'
import type { Collection } from '@/models/collections'
import { useCollection } from '@/viewmodels/useCollection'
import { MovieGrid, MovieGridSkeleton } from './MovieGrid'

export function CollectionSection({ collection }: { collection: Collection }) {
  const { state, retry } = useCollection(collection)

  return (
    <section className="container-page py-16 sm:py-24">
      <SectionHeading title={collection.title} description={collection.description} />
      <div className="mt-9">
        {state.status === 'loading' && <MovieGridSkeleton count={collection.movieIds.length} />}
        {state.status === 'error' && <ErrorMessage error={state.error} onRetry={retry} />}
        {state.status === 'success' && <MovieGrid movies={state.data} />}
      </div>
    </section>
  )
}
