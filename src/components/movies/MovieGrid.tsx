import * as m from 'motion/react-m'
import { Skeleton } from '@/components/common/Skeleton'
import type { MovieSummary } from '@/models/movie'
import { riseIn, staggerChildren } from '@/utils/motion'
import { MovieCard } from './MovieCard'

const gridStyles =
  'grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4 xl:grid-cols-6'

export function MovieGrid({ movies }: { movies: MovieSummary[] }) {
  return (
    <m.ul
      className={gridStyles}
      variants={staggerChildren}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.05 }}
    >
      {movies.map((movie) => (
        <m.li key={movie.id} variants={riseIn}>
          <MovieCard movie={movie} />
        </m.li>
      ))}
    </m.ul>
  )
}

/** Same layout as the grid, so nothing jumps when the films arrive. */
export function MovieGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div role="status">
      <span className="sr-only">Loading films</span>
      <div className={gridStyles}>
        {Array.from({ length: count }, (_, index) => (
          <div key={index}>
            <Skeleton className="aspect-2/3 rounded-poster" />
            <Skeleton className="mt-3.5 h-4 w-4/5 rounded-poster" />
            <Skeleton className="mt-2.5 h-3.5 w-2/5 rounded-poster" />
          </div>
        ))}
      </div>
    </div>
  )
}
