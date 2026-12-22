import { Link } from 'react-router-dom'
import type { MovieSummary } from '@/models/movie'
import { paths } from '@/routes/paths'
import { Poster } from './Poster'
import { Rating } from './Rating'

export function MovieCard({ movie }: { movie: MovieSummary }) {
  const { id, title, year, posterUrl, rating, genres } = movie

  return (
    <Link to={paths.movie(id)} className="group block rounded-poster">
      <div className="relative transition-transform duration-500 ease-out-soft group-hover:-translate-y-1.5 group-focus-visible:-translate-y-1.5">
        <Poster title={title} url={posterUrl} />
        {genres.length > 0 && (
          <p className="absolute inset-x-0 bottom-0 rounded-b-poster bg-linear-to-t from-canvas via-canvas/75 to-transparent px-3 pt-14 pb-3 text-sm opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
            {genres.join(', ')}
          </p>
        )}
      </div>
      <h3 className="mt-3.5 leading-snug font-semibold text-pretty">{title}</h3>
      <div className="mt-1 flex items-center gap-3 text-sm text-muted">
        {year !== null && <span className="tabular-nums">{year}</span>}
        <Rating value={rating} />
      </div>
    </Link>
  )
}
