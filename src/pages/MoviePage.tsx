import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { buttonStyles } from '@/components/common/buttonStyles'
import { ErrorMessage } from '@/components/common/ErrorMessage'
import { MovieDetailsSkeleton } from '@/components/movies/details/MovieDetailsSkeleton'
import { MovieDetailsView } from '@/components/movies/details/MovieDetailsView'
import { usePageTitle } from '@/hooks/usePageTitle'
import { paths } from '@/routes/paths'
import { ApiError } from '@/services/api/client'
import { recentMovies } from '@/services/recentMovies'
import { useMovie } from '@/viewmodels/useMovie'

const isMissing = (error: unknown) =>
  error instanceof ApiError && ['not_found', 'invalid_request'].includes(error.code)

export function MoviePage() {
  const { id = '' } = useParams()
  const { state, retry } = useMovie(id)
  const movie = state.status === 'success' ? state.data : null
  usePageTitle(movie?.title ?? 'Film details')

  useEffect(() => {
    if (movie) recentMovies.add(movie)
  }, [movie])

  if (state.status === 'loading') return <MovieDetailsSkeleton />
  if (state.status === 'success') return <MovieDetailsView movie={state.data} />

  return (
    <div className="container-page flex min-h-[80dvh] flex-col items-start justify-center gap-6 pt-32 pb-20">
      {isMissing(state.error) ? (
        <>
          <h1 className="max-w-[12ch] type-display">We can’t find this film</h1>
          <p className="text-lg text-muted">The link may be old, or the address may have a typo.</p>
          <Link to={paths.discover} className={buttonStyles('primary', 'lg')}>
            Search for a film
          </Link>
        </>
      ) : (
        <>
          <h1 className="type-heading">This film didn’t load</h1>
          <ErrorMessage error={state.error} onRetry={retry} />
        </>
      )}
    </div>
  )
}
