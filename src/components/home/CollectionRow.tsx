import { SectionHeading } from '@/components/common/SectionHeading'
import { WhenNear } from '@/components/common/WhenNear'
import { CollectionCarousel } from '@/components/movies/CollectionCarousel'
import { MovieCarouselSkeleton } from '@/components/movies/MovieCarousel'
import type { Collection } from '@/models/collections'

export function CollectionRow({ collection }: { collection: Collection }) {
  return (
    <section className="offscreen-row">
      <div className="container-page">
        <SectionHeading title={collection.title} description={collection.description} />
      </div>
      <div className="mt-3">
        <WhenNear fallback={<MovieCarouselSkeleton />}>
          <CollectionCarousel collection={collection} />
        </WhenNear>
      </div>
    </section>
  )
}
