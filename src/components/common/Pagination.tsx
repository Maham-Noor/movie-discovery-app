import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/utils/cn'
import { pageItems } from '@/utils/pageItems'
import { buttonStyles } from './buttonStyles'

interface PaginationProps {
  page: number
  pageCount: number
  /** Builds the address of a page. Real links can be opened in a new tab. */
  getPath: (page: number) => string
}

export function Pagination({ page, pageCount, getPath }: PaginationProps) {
  if (pageCount <= 1) return null

  return (
    <nav aria-label="Pages of results" className="flex items-center justify-between gap-4">
      <div className="min-w-24">
        {page > 1 && (
          <Link to={getPath(page - 1)} className={buttonStyles('secondary')}>
            <ArrowLeft aria-hidden className="size-4" />
            Previous
          </Link>
        )}
      </div>

      <p className="text-sm text-muted tabular-nums md:hidden">
        Page {page} of {pageCount}
      </p>
      <ul className="hidden items-center gap-1 md:flex">
        {pageItems(page, pageCount).map((item, index) => (
          <li key={item === 'gap' ? `gap-${index}` : item}>
            {item === 'gap' ? (
              <span aria-hidden className="grid size-11 place-items-center text-subtle">
                …
              </span>
            ) : (
              <Link
                to={getPath(item)}
                aria-label={`Page ${item}`}
                aria-current={item === page ? 'page' : undefined}
                className={cn(
                  'grid h-11 min-w-11 place-items-center rounded-control px-2 text-sm font-semibold tabular-nums transition-colors',
                  item === page ? 'bg-ink text-canvas' : 'text-muted hover:bg-raised hover:text-ink',
                )}
              >
                {item}
              </Link>
            )}
          </li>
        ))}
      </ul>

      <div className="flex min-w-24 justify-end">
        {page < pageCount && (
          <Link to={getPath(page + 1)} className={buttonStyles('secondary')}>
            Next
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        )}
      </div>
    </nav>
  )
}
