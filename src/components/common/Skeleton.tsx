import { cn } from '@/utils/cn'

/**
 * Placeholder with the shape of content that is still loading. It is hidden
 * from screen readers, so the loading region itself must announce its state.
 *
 * It doesn't move by itself. Put `animate-breathe` on the element around a
 * group of them: dozens of separate animations would slow phones down.
 */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('bg-raised', className)} />
}
