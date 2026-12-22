import { Star } from 'lucide-react'
import type { MovieDetails } from '@/models/movie'

/** Ratings from IMDb and other sites, side by side. */
export function MovieScores({ movie }: { movie: MovieDetails }) {
  const { rating, imdbVotes, otherRatings } = movie
  if (rating === null && otherRatings.length === 0) return null

  return (
    <dl className="flex flex-wrap gap-x-10 gap-y-5">
      {rating !== null && (
        <div>
          <dt className="text-sm text-muted">
            IMDb
            {imdbVotes !== null && <span> ({imdbVotes.toLocaleString('en')} votes)</span>}
          </dt>
          <dd className="mt-1 flex items-center gap-2 type-heading tabular-nums">
            <Star aria-hidden className="size-6 fill-rating text-rating" />
            {rating.toFixed(1)}/10
          </dd>
        </div>
      )}
      {otherRatings.map(({ source, value }) => (
        <div key={source}>
          <dt className="text-sm text-muted">{source}</dt>
          <dd className="mt-1 type-heading tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
