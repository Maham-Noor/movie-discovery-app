import { Button } from '@/components/common/Button'
import { SectionHeading } from '@/components/common/SectionHeading'
import { MovieCarousel } from '@/components/movies/MovieCarousel'
import { useRecentMovies } from '@/viewmodels/useRecentMovies'

/** Appears once the visitor has opened a film. */
export function RecentRow() {
  const { movies, clear } = useRecentMovies()
  if (movies.length === 0) return null

  return (
    <section>
      <div className="container-page">
        <SectionHeading
          title="Recently viewed"
          description="Saved on this device only."
          action={
            <Button variant="ghost" onClick={clear}>
              Clear list
            </Button>
          }
        />
      </div>
      <div className="mt-3">
        <MovieCarousel movies={movies} label="Recently viewed" />
      </div>
    </section>
  )
}
