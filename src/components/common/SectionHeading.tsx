import type { ReactNode } from 'react'

interface SectionHeadingProps {
  title: string
  description?: string
  /** Optional link or control, shown at the end of the row. */
  action?: ReactNode
}

export function SectionHeading({ title, description, action }: SectionHeadingProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
      <div>
        <h2 className="type-heading">{title}</h2>
        {description && <p className="mt-2 max-w-prose text-muted">{description}</p>}
      </div>
      {action}
    </div>
  )
}
