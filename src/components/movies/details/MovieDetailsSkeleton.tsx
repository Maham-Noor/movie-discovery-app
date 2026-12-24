import { Skeleton } from '@/components/common/Skeleton'
import { cn } from '@/utils/cn'
import { detailsGrid } from './detailsGrid'

export function MovieDetailsSkeleton() {
  return (
    <div role="status" className={cn(detailsGrid, 'animate-breathe')}>
      <span className="sr-only">Loading film</span>
      <Skeleton className="aspect-2/3 w-52 rounded-poster md:w-full" />
      <div className="lg:max-w-4xl">
        <Skeleton className="h-20 w-4/5 rounded-poster lg:h-24" />
        <Skeleton className="mt-6 h-6 w-1/2 rounded-poster" />
        <Skeleton className="mt-12 h-14 w-3/5 rounded-poster" />
        <Skeleton className="mt-12 h-32 w-full max-w-[65ch] rounded-poster" />
      </div>
    </div>
  )
}
