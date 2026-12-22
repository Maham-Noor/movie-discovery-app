import { Link } from 'react-router-dom'
import { CollectionSection } from '@/components/movies/CollectionSection'
import { SearchField } from '@/components/search/SearchField'
import { SearchResults } from '@/components/search/SearchResults'
import { usePageTitle } from '@/hooks/usePageTitle'
import { starterCollection } from '@/models/collections'
import { paths } from '@/routes/paths'
import { useSearchQuery } from '@/viewmodels/useSearchQuery'

const examples = ['Blade Runner', 'Before Sunrise', 'Godzilla', 'Paddington']

export function DiscoverPage() {
  const { query, page, input, change, submit } = useSearchQuery()
  usePageTitle(query ? `Search: ${query}` : 'Discover')

  return (
    <>
      <div className="container-page pt-32 pb-14 md:pt-40">
        <h1 className="type-display">Discover</h1>
        <div className="mt-10 max-w-4xl">
          <SearchField value={input} onChange={change} onSubmit={submit} />
        </div>
        {!query && (
          <ul aria-label="Example searches" className="mt-5 flex flex-wrap gap-x-6">
            {examples.map((title) => (
              <li key={title}>
                <Link
                  to={paths.search(title)}
                  className="inline-flex min-h-11 items-center text-muted underline decoration-line-strong underline-offset-4 transition-colors hover:text-ink hover:decoration-accent"
                >
                  {title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      {query ? (
        <div className="container-page pb-24">
          <SearchResults query={query} page={page} />
        </div>
      ) : (
        <CollectionSection collection={starterCollection} />
      )}
    </>
  )
}
