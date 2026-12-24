import * as m from 'motion/react-m'
import { Link } from 'react-router-dom'
import { Skeleton } from '@/components/common/Skeleton'
import { CardFavouriteButton } from '@/components/favourites/CardFavouriteButton'
import { Poster } from '@/components/movies/Poster'
import { Rating } from '@/components/movies/Rating'
import type { Recommendation } from '@/models/recommendation'
import { paths } from '@/routes/paths'
import { cn } from '@/utils/cn'
import { formatRuntime } from '@/utils/formatRuntime'
import { riseIn, staggerChildren } from '@/utils/motion'

const listStyles = 'grid gap-x-12 gap-y-12 lg:grid-cols-2'
const bestStyles = 'lg:col-span-2'
const posterStyles = 'w-28 shrink-0 sm:w-36'
const bestPosterStyles = 'w-28 shrink-0 sm:w-56'

/** The best match comes first and larger, with the others in pairs below. */
export function RecommendationList({ picks }: { picks: Recommendation[] }) {
  return (
    <m.ul
      aria-label="Suggested films"
      className={listStyles}
      variants={staggerChildren}
      initial="hidden"
      animate="visible"
    >
      {picks.map((pick, index) => (
        <m.li key={pick.movie.id} variants={riseIn} className={cn(index === 0 && bestStyles)}>
          <Pick {...pick} isBest={index === 0} />
        </m.li>
      ))}
    </m.ul>
  )
}

function Pick({ movie, runtimeMinutes, reason, isBest }: Recommendation & { isBest: boolean }) {
  const { id, title, year, posterUrl, rating, genres } = movie

  return (
    <article className={cn('group flex gap-5 sm:gap-7', isBest && 'sm:items-end sm:gap-10')}>
      <div className={cn('relative', isBest ? bestPosterStyles : posterStyles)}>
        {/* The title below links to the same page, so this one is for the mouse. */}
        <Link
          to={paths.movie(id)}
          aria-hidden
          tabIndex={-1}
          className="block transition-transform duration-500 ease-out-soft group-hover:-translate-y-1.5 group-has-[a:focus-visible]:-translate-y-1.5"
        >
          <Poster title={title} url={posterUrl} isPriority />
        </Link>
        <CardFavouriteButton movie={movie} />
      </div>
      <div className="min-w-0">
        <h3 className={cn('[overflow-wrap:anywhere]', isBest ? 'type-film-long' : 'type-heading')}>
          <Link
            to={paths.movie(id)}
            className="rounded-control decoration-accent decoration-2 underline-offset-4 hover:underline"
          >
            {title}
          </Link>
        </h3>
        <p className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted tabular-nums">
          {year !== null && <span>{year}</span>}
          {runtimeMinutes !== null && <span>{formatRuntime(runtimeMinutes)}</span>}
          <Rating value={rating} />
        </p>
        <p className={cn('mt-4 max-w-[52ch] text-pretty', isBest && 'sm:text-xl')}>{reason}</p>
        {genres.length > 0 && <p className="mt-3 text-sm text-muted">{genres.join(', ')}</p>}
      </div>
    </article>
  )
}

/** Same layout as the list, so nothing jumps when the films arrive. */
export function RecommendationSkeleton() {
  return (
    <div className={cn(listStyles, 'animate-breathe')}>
      {Array.from({ length: 5 }, (_, index) => (
        <div
          key={index}
          className={cn('flex gap-5 sm:gap-7', index === 0 && `${bestStyles} sm:items-end sm:gap-10`)}
        >
          <div className={index === 0 ? bestPosterStyles : posterStyles}>
            <Skeleton className="aspect-2/3 rounded-poster" />
          </div>
          <div className="grow">
            <Skeleton className="h-8 w-3/5 rounded-poster" />
            <Skeleton className="mt-4 h-4 w-2/5 rounded-poster" />
            <Skeleton className="mt-5 h-4 w-full max-w-md rounded-poster" />
            <Skeleton className="mt-2.5 h-4 w-4/5 max-w-sm rounded-poster" />
          </div>
        </div>
      ))}
    </div>
  )
}
