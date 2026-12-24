import { ArrowUpRight } from 'lucide-react'
import * as m from 'motion/react-m'
import { buttonStyles } from '@/components/common/buttonStyles'
import { FavouriteButton } from '@/components/favourites/FavouriteButton'
import type { MovieDetails } from '@/models/movie'
import { cn } from '@/utils/cn'
import { formatRuntime } from '@/utils/formatRuntime'
import { riseIn, staggerChildren } from '@/utils/motion'
import { CreditBlock } from '../CreditBlock'
import { Poster } from '../Poster'
import { detailsGrid } from './detailsGrid'
import { MovieFacts } from './MovieFacts'
import { MovieScores } from './MovieScores'
import { PosterBackdrop } from './PosterBackdrop'

/** Titles longer than this would fill the whole screen at full size. */
const LONG_TITLE = 28

export function MovieDetailsView({ movie }: { movie: MovieDetails }) {
  const { title, year, posterUrl, certificate, runtimeMinutes, genres, plot } = movie

  return (
    <article className="relative isolate">
      <PosterBackdrop url={posterUrl} />
      <m.div
        className={detailsGrid}
        variants={staggerChildren}
        initial="hidden"
        animate="visible"
      >
        <m.div variants={riseIn}>
          <Poster
            title={title}
            url={posterUrl}
            alt={`Poster for ${title}`}
            isPriority
            className="w-52 md:sticky md:top-28 md:w-full"
          />
        </m.div>

        <div className="space-y-10 lg:max-w-4xl">
          <m.header variants={riseIn}>
            <h1
              className={cn(
                '[overflow-wrap:anywhere]',
                title.length > LONG_TITLE ? 'type-film-long' : 'type-film',
              )}
            >
              {title}
            </h1>
            <ul
              aria-label="At a glance"
              className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-lg"
            >
              {year !== null && <li className="tabular-nums">{year}</li>}
              {runtimeMinutes !== null && <li>{formatRuntime(runtimeMinutes)}</li>}
              {certificate && (
                <li className="rounded-poster border border-line-strong px-2 text-base">
                  <span className="sr-only">Rated </span>
                  {certificate}
                </li>
              )}
              {genres.length > 0 && <li className="text-muted">{genres.join(', ')}</li>}
            </ul>
          </m.header>

          <m.div variants={riseIn}>
            <MovieScores movie={movie} />
          </m.div>

          <m.p variants={riseIn} className="max-w-[65ch] text-lg leading-relaxed text-pretty">
            {plot ?? <span className="text-muted">OMDb has no plot summary for this film.</span>}
          </m.p>

          <m.div variants={riseIn}>
            <CreditBlock
              credits={[
                { label: 'directed by', names: movie.directors },
                { label: 'starring', names: movie.actors },
                { label: 'written by', names: movie.writers },
              ]}
            />
          </m.div>

          <m.div variants={riseIn} className="flex flex-wrap gap-4">
            <FavouriteButton movie={movie} />
            <a
              href={`https://www.imdb.com/title/${movie.id}/`}
              className={buttonStyles('secondary', 'lg')}
            >
              View on IMDb
              <ArrowUpRight aria-hidden className="size-4" />
            </a>
          </m.div>

          <m.div variants={riseIn} className="pt-4">
            <MovieFacts movie={movie} />
          </m.div>
        </div>
      </m.div>
    </article>
  )
}
