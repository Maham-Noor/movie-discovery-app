import { Heart } from 'lucide-react'
import * as m from 'motion/react-m'
import { cn } from '@/utils/cn'

/** Fills and gives a small beat when a film becomes a favourite. */
export function FavouriteHeart({ isFavourite }: { isFavourite: boolean }) {
  return (
    <m.span
      aria-hidden
      className="grid"
      initial={false}
      animate={{ scale: isFavourite ? [1, 1.35, 1] : 1 }}
      transition={{ duration: 0.35 }}
    >
      <Heart className={cn('size-5', isFavourite && 'fill-current')} />
    </m.span>
  )
}
