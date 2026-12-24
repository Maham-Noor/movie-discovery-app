import { Link } from 'react-router-dom'
import { mainLinks } from './navigation'
import { Wordmark } from './Wordmark'

const REPOSITORY_URL = 'https://github.com/Maham-Noor/movie-discovery-app'
const OMDB_URL = 'https://www.omdbapi.com/'
const linkStyles = 'inline-flex min-h-11 items-center text-muted transition-colors hover:text-ink'

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="container-page flex flex-wrap items-center justify-between gap-x-10 gap-y-4 py-10">
        <Wordmark />
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-7 text-sm">
            {mainLinks.map(({ to, label }) => (
              <li key={to}>
                <Link to={to} className={linkStyles}>
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <a href={REPOSITORY_URL} className={linkStyles}>
                Source code
              </a>
            </li>
            <li>
              <a href={OMDB_URL} className={linkStyles}>
                Film data from OMDb
              </a>
            </li>
          </ul>
        </nav>
        {import.meta.env.VITE_SENTRY_DSN && (
          <p className="w-full text-sm text-muted">
            When something breaks, this site sends a technical report to Sentry, without your name,
            email or searches.
          </p>
        )}
      </div>
    </footer>
  )
}
