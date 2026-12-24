import { ChevronLeft, ChevronRight } from 'lucide-react'
import * as m from 'motion/react-m'
import { useRef } from 'react'
import { Skeleton } from '@/components/common/Skeleton'
import { useScrollEdges } from '@/hooks/useScrollEdges'
import type { MovieSummary } from '@/models/movie'
import { cn } from '@/utils/cn'
import { riseIn, staggerChildren } from '@/utils/motion'
import { MovieCard } from './MovieCard'

// The padding leaves room for cards to lift and for their focus outline.
// `relative` keeps hidden screen reader text from widening the page.
const trackStyles =
  'relative flex snap-x snap-proximity gap-4 overflow-x-auto pt-4 pb-6 container-bleed [scrollbar-width:none] sm:gap-6'
const itemStyles = 'w-[40vw] max-w-44 shrink-0 snap-start sm:w-48 sm:max-w-none lg:w-52'
const arrowStyles =
  'group absolute top-0 z-10 hidden h-full w-20 place-items-center from-(--fade) from-35% to-transparent transition-opacity duration-300 disabled:pointer-events-none disabled:opacity-0 md:grid'

const arrowIconStyles =
  'grid size-11 place-items-center rounded-control bg-ink text-canvas transition-transform duration-200 group-hover:scale-105 group-active:scale-95'

interface MovieCarouselProps {
  movies: MovieSummary[]
  /** Names the list for screen readers. */
  label: string
}

/**
 * A sideways row of films. It is an ordinary scrolling list, so touch,
 * trackpad and Tab all work. The arrows are an extra for mouse users.
 */
export function MovieCarousel({ movies, label }: MovieCarouselProps) {
  const trackRef = useRef<HTMLUListElement>(null)
  const { atStart, atEnd, scrollByPage } = useScrollEdges(trackRef)

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={`Scroll ${label} back`}
        disabled={atStart}
        onClick={() => scrollByPage(-1)}
        className={cn(arrowStyles, 'left-0 bg-linear-to-r')}
      >
        <span className={arrowIconStyles}>
          <ChevronLeft aria-hidden className="size-5" />
        </span>
      </button>
      <m.ul
        ref={trackRef}
        aria-label={label}
        className={trackStyles}
        variants={staggerChildren}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.05 }}
      >
        {movies.map((movie) => (
          <m.li key={movie.id} variants={riseIn} className={itemStyles}>
            <MovieCard movie={movie} />
          </m.li>
        ))}
      </m.ul>
      <button
        type="button"
        aria-label={`Scroll ${label} forward`}
        disabled={atEnd}
        onClick={() => scrollByPage(1)}
        className={cn(arrowStyles, 'right-0 bg-linear-to-l')}
      >
        <span className={arrowIconStyles}>
          <ChevronRight aria-hidden className="size-5" />
        </span>
      </button>
    </div>
  )
}

export function MovieCarouselSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading films</span>
      <div className={cn(trackStyles, 'animate-breathe overflow-x-hidden')}>
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className={itemStyles}>
            <Skeleton className="aspect-2/3 rounded-poster" />
            <Skeleton className="mt-3.5 h-4 w-4/5 rounded-poster" />
            <Skeleton className="mt-2.5 h-3.5 w-2/5 rounded-poster" />
          </div>
        ))}
      </div>
    </div>
  )
}
