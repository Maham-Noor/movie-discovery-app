import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/common/Button'
import { buttonStyles } from '@/components/common/buttonStyles'
import { FavouritesGrid } from '@/components/favourites/FavouritesGrid'
import { MovieGridSkeleton } from '@/components/movies/MovieGrid'
import { usePageTitle } from '@/hooks/usePageTitle'
import { paths } from '@/routes/paths'
import { useFavourites } from '@/viewmodels/useFavourites'

/** Firestore's own reasons for a database that is missing or locked. */
function isNotSetUp(error: unknown) {
  const code = (error as { code?: unknown } | null)?.code
  return code === 'permission-denied' || code === 'not-found' || code === 'failed-precondition'
}

export function FavouritesPage() {
  usePageTitle('Favourites')
  const { state, retry } = useFavourites()
  const headingRef = useRef<HTMLHeadingElement>(null)

  // Removing a film removes the button that had focus. Without this, keyboard
  // users would be sent back to the top of the page.
  const keepFocus = () => {
    if (document.activeElement === document.body) headingRef.current?.focus()
  }

  const count = state.status === 'success' ? state.data.length : 0

  return (
    <div className="container-page min-h-[80dvh] pt-32 pb-24 md:pt-40">
      <h1 ref={headingRef} tabIndex={-1} className="type-display outline-none">
        Favourites
      </h1>
      {count > 0 && (
        // A heading, because the film titles below are one level deeper.
        <h2 className="mt-5 text-lg text-muted">{count === 1 ? '1 film' : `${count} films`}</h2>
      )}

      <div className="mt-12">
        {state.status === 'loading' && <MovieGridSkeleton count={6} />}

        {state.status === 'error' && (
          <div role="alert" className="rounded-panel border border-line bg-surface p-7 sm:p-9">
            <p className="max-w-prose text-lg">
              {isNotSetUp(state.error)
                ? 'Favourites aren’t set up on this site yet.'
                : 'Your favourites didn’t load. Check your connection and try again.'}
            </p>
            <Button variant="secondary" className="mt-6" onClick={retry}>
              Try again
            </Button>
          </div>
        )}

        {state.status === 'success' && (
          <>
            <FavouritesGrid movies={state.data} onRemoved={keepFocus} />
            {count === 0 && (
              <div className="flex flex-col items-start gap-6">
                <p className="max-w-[42ch] text-lg text-muted">
                  No films here yet. Choose the heart on any film to keep it.
                </p>
                <Link to={paths.discover} className={buttonStyles('primary', 'lg')}>
                  Find a film
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
