import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { buttonStyles } from '@/components/common/buttonStyles'
import { ErrorMessage } from '@/components/common/ErrorMessage'
import { Pagination } from '@/components/common/Pagination'
import { MovieGrid, MovieGridSkeleton } from '@/components/movies/MovieGrid'
import type { MovieSearchResult } from '@/models/movie'
import { paths } from '@/routes/paths'
import { cn } from '@/utils/cn'
import { useMovieSearch } from '@/viewmodels/useMovieSearch'

const RESULTS_PER_PAGE = 10

interface SearchResultsProps {
  query: string
  page: number
}

function describe({ total, exactTitleOnly }: MovieSearchResult, query: string) {
  if (exactTitleOnly) return `A film titled “${query}”`
  if (total === 0) return `No films match “${query}”`
  return `${total.toLocaleString('en')} ${total === 1 ? 'film matches' : 'films match'} “${query}”`
}

export function SearchResults({ query, page }: SearchResultsProps) {
  const { state, retry } = useMovieSearch(query, page)
  const headingRef = useRef<HTMLHeadingElement>(null)

  // Moving to another page of results returns to the top of the list.
  const shownPage = useRef(page)
  useEffect(() => {
    if (shownPage.current === page) return
    shownPage.current = page
    headingRef.current?.scrollIntoView()
    headingRef.current?.focus({ preventScroll: true })
  }, [page])

  // While a new search loads, the last results stay on screen, dimmed.
  const isLoading = state.status === 'loading'
  const result = state.status === 'success' ? state.data : isLoading ? state.previous : undefined
  const summary = state.status === 'success' ? describe(state.data, query) : ''
  const waitingTitle = isLoading ? `Searching for “${query}”` : `“${query}”`

  return (
    <section aria-label="Search results" aria-busy={isLoading}>
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="scroll-mt-28 type-heading [overflow-wrap:anywhere] outline-none"
      >
        {summary || waitingTitle}
      </h2>
      {/* Read out by screen readers whenever the results change. */}
      <p role="status" className="sr-only">
        {summary}
      </p>

      <div className="mt-9">
        {state.status === 'error' && <ErrorMessage error={state.error} onRetry={retry} />}
        {isLoading && !result?.movies.length && (
          <MovieGridSkeleton count={RESULTS_PER_PAGE} columns={5} />
        )}
        {result && result.movies.length > 0 && (
          <div className={cn('transition-opacity duration-300', isLoading && 'opacity-40')}>
            <MovieGrid
              key={result.movies.map((movie) => movie.id).join()}
              movies={result.movies}
              columns={5}
            />
          </div>
        )}
        {state.status === 'success' && <Outcome result={state.data} query={query} />}
      </div>
    </section>
  )
}

/** What comes after the films: page links, or advice when there are none. */
function Outcome({ result, query }: { result: MovieSearchResult; query: string }) {
  if (result.exactTitleOnly) {
    return (
      <p className="mt-10 max-w-prose text-muted">
        Too many titles contain “{query}” to list them all. Add another word to find a different
        film.
      </p>
    )
  }
  if (result.movies.length > 0) {
    return (
      <div className="mt-14">
        <Pagination
          page={result.page}
          pageCount={result.pageCount}
          getPath={(page) => paths.search(query, page)}
        />
      </div>
    )
  }
  if (result.page > 1) {
    return (
      <>
        <p className="mb-6 text-muted">There are no results on page {result.page}.</p>
        <Link to={paths.search(query)} className={buttonStyles('secondary')}>
          Go to the first page
        </Link>
      </>
    )
  }
  return (
    <p className="max-w-prose text-muted">
      Check the spelling, or try fewer words. Search looks at film titles only, not actors or
      directors.
    </p>
  )
}
