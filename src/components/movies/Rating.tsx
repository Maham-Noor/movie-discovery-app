import { Star } from 'lucide-react'

/** IMDb score out of 10. Shows nothing when a film has no score. */
export function Rating({ value }: { value: number | null }) {
  if (value === null) return null

  const score = value.toFixed(1)
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums">
      <Star aria-hidden className="size-3.5 fill-rating text-rating" />
      <span aria-hidden>{score}</span>
      <span className="sr-only">IMDb rating {score} out of 10</span>
    </span>
  )
}
