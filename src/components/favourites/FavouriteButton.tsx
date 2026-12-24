import { Button } from '@/components/common/Button'
import type { MovieSummary } from '@/models/movie'
import { useFavouriteToggle } from '@/viewmodels/useFavourites'
import { FavouriteHeart } from './FavouriteHeart'

/** The labelled button on a film's own page. */
export function FavouriteButton({ movie }: { movie: MovieSummary }) {
  const { isFavourite, toggle } = useFavouriteToggle(movie)

  return (
    <Button variant={isFavourite ? 'secondary' : 'primary'} size="lg" onClick={toggle}>
      <FavouriteHeart isFavourite={isFavourite} />
      {isFavourite ? 'Remove from favourites' : 'Add to favourites'}
    </Button>
  )
}
