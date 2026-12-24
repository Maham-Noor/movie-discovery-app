import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Skeleton } from '@/components/common/Skeleton'
import { Poster } from '@/components/movies/Poster'
import { Rating } from '@/components/movies/Rating'
import { featuredMovieIds } from '@/models/collections'
import { paths } from '@/routes/paths'
import { pickForToday } from '@/utils/pickForToday'
import { useMovie } from '@/viewmodels/useMovie'

// Side by side on phones, stacked under the projector light on wide screens.
const frameStyles = 'grid grid-cols-[7.5rem_1fr] items-end gap-5 lg:block lg:w-76 xl:w-84'

export function FilmOfTheDay() {
  const [id] = useState(() => pickForToday(featuredMovieIds) ?? '')
  const { state } = useMovie(id)

  // The page works without this, so a failure here isn't worth an error box.
  if (state.status === 'error') return null
  if (state.status === 'loading') {
    return (
      <div aria-hidden className={`animate-breathe ${frameStyles}`}>
        <Skeleton className="aspect-2/3 rounded-poster" />
        <div className="lg:mt-5">
          <Skeleton className="h-4 w-28 rounded-poster" />
          <Skeleton className="mt-2 h-9 w-4/5 rounded-poster" />
          <Skeleton className="mt-3 h-4 w-1/2 rounded-poster" />
        </div>
      </div>
    )
  }

  const { title, year, posterUrl, rating, directors } = state.data
  return (
    <Link to={paths.movie(id)} className={`group rounded-poster ${frameStyles}`}>
      <div className="transition-transform duration-500 ease-out-soft group-hover:-translate-y-1.5 group-focus-visible:-translate-y-1.5">
        <Poster title={title} url={posterUrl} isPriority />
      </div>
      <div className="lg:mt-5">
        <p className="text-sm text-muted">Film of the day</p>
        <h2 className="mt-1 type-heading">{title}</h2>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
          {year !== null && <span className="tabular-nums">{year}</span>}
          {directors.length > 0 && <span>{directors.join(', ')}</span>}
          <Rating value={rating} />
        </div>
      </div>
    </Link>
  )
}
