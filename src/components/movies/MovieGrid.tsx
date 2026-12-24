import * as m from 'motion/react-m'
import { Skeleton } from '@/components/common/Skeleton'
import type { MovieSummary } from '@/models/movie'
import { cn } from '@/utils/cn'
import { riseIn, staggerChildren } from '@/utils/motion'
import { gridStyles, type Columns } from './gridStyles'
import { MovieCard } from './MovieCard'

interface MovieGridProps {
  movies: MovieSummary[]
  columns?: Columns
}

export function MovieGrid({ movies, columns = 6 }: MovieGridProps) {
  return (
    <m.ul
      className={gridStyles[columns]}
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
export function MovieGridSkeleton({ count = 12, columns = 6 }: { count?: number; columns?: Columns }) {
  return (
    <div role="status">
      <span className="sr-only">Loading films</span>
      <div className={cn(gridStyles[columns], 'animate-breathe')}>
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
