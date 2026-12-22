import * as m from 'motion/react-m'
import { useState } from 'react'
import { SectionHeading } from '@/components/common/SectionHeading'
import { WhenNear } from '@/components/common/WhenNear'
import { CollectionCarousel } from '@/components/movies/CollectionCarousel'
import { MovieCarouselSkeleton } from '@/components/movies/MovieCarousel'
import { genres } from '@/models/genres'
import { cn } from '@/utils/cn'

export function GenreBrowser() {
  const [selected, setSelected] = useState(genres[0])

  return (
    <section className="border-y border-line bg-surface py-16 [--fade:var(--color-surface)] sm:py-20">
      <div className="container-page">
        <SectionHeading title="Browse by genre" />
        <ul className="mt-6 flex flex-wrap gap-x-7 gap-y-1">
          {genres.map((genre) => {
            const isSelected = genre === selected
            return (
              <li key={genre.title}>
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelected(genre)}
                  className={cn(
                    'relative min-h-11 text-lg font-semibold transition-colors [font-stretch:85%]',
                    isSelected ? 'text-ink' : 'text-muted hover:text-ink',
                  )}
                >
                  {genre.title}
                  {isSelected && (
                    <m.span
                      layoutId="genre-marker"
                      className="absolute inset-x-0 bottom-1 h-0.5 bg-accent"
                      transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                    />
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      <div className="mt-3">
        <WhenNear fallback={<MovieCarouselSkeleton />}>
          <CollectionCarousel collection={selected} />
        </WhenNear>
      </div>
    </section>
  )
}
