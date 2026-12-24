import { AnimatePresence, domMax, LazyMotion } from 'motion/react'
import * as m from 'motion/react-m'
import { MovieCard } from '@/components/movies/MovieCard'
import { gridStyles } from '@/components/movies/gridStyles'
import type { MovieSummary } from '@/models/movie'

interface FavouritesGridProps {
  movies: MovieSummary[]
  /** Runs once a removed film has faded out. */
  onRemoved: () => void
}

/** A film grid whose films fade out when removed while the rest close the gap. */
export function FavouritesGrid({ movies, onRemoved }: FavouritesGridProps) {
  return (
    // domMax adds layout animations, which let the other films close the gap.
    <LazyMotion features={domMax} strict>
      <ul className={gridStyles[6]} aria-label="Favourites">
        <AnimatePresence mode="popLayout" onExitComplete={onRemoved}>
          {movies.map((movie) => (
            <m.li
              key={movie.id}
              layout="position"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
            >
              <MovieCard movie={movie} />
            </m.li>
          ))}
        </AnimatePresence>
      </ul>
    </LazyMotion>
  )
}
