import type { MovieSummary } from '@/models/movie'
import { cn } from '@/utils/cn'
import { useFavouriteToggle } from '@/viewmodels/useFavourites'
import { FavouriteHeart } from './FavouriteHeart'

// With a mouse, an empty heart waits until its card is pointed at. Touch
// screens have no hover, so there it always shows.
const quietStyles =
  '[@media(hover:hover)]:[&:not(:focus-visible,.group:hover_*,.group:has(a:focus-visible)_*)]:opacity-0'

/** The heart in the corner of a poster. */
export function CardFavouriteButton({ movie }: { movie: MovieSummary }) {
  const { isFavourite, toggle } = useFavouriteToggle(movie)

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={
        isFavourite ? `Remove ${movie.title} from favourites` : `Add ${movie.title} to favourites`
      }
      className={cn(
        'absolute top-2 right-2 grid size-11 place-items-center rounded-control bg-canvas/80 transition duration-300 ease-out-soft',
        'group-hover:-translate-y-1.5 hover:bg-canvas group-has-[a:focus-visible]:-translate-y-1.5 active:scale-90',
        isFavourite ? 'text-accent' : cn('text-ink', quietStyles),
      )}
    >
      <FavouriteHeart isFavourite={isFavourite} />
    </button>
  )
}
