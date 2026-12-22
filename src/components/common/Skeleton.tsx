import { cn } from '@/utils/cn'

/**
 * Placeholder with the shape of content that is still loading. It is hidden
 * from screen readers, so the loading region itself must announce its state.
 */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('relative overflow-hidden bg-raised', className)}>
      <div className="absolute inset-0 animate-shimmer bg-linear-to-r from-transparent via-white/6 to-transparent" />
    </div>
  )
}
