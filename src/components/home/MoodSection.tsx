import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { moodIdeas } from '@/components/ask/ideas'
import { paths } from '@/routes/paths'

/** The way in to AI suggestions. Choosing a mood fills it in on the Ask page. */
export function MoodSection() {
  return (
    <section className="offscreen-row container-page grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div>
        <h2 className="type-heading">Only know the mood?</h2>
        <p className="mt-3 max-w-[38ch] text-muted">
          Describe it in your own words and AI suggests films that fit.
        </p>
      </div>
      <ul className="border-t border-line">
        {moodIdeas.map((request) => (
          <li key={request} className="border-b border-line">
            <Link
              to={paths.ask}
              state={{ request }}
              className="group flex min-h-16 items-center justify-between gap-6 py-3 text-xl font-semibold transition-colors [font-stretch:85%] hover:text-accent-bright sm:text-2xl"
            >
              {request}
              <ArrowRight
                aria-hidden
                className="size-5 shrink-0 text-muted transition-transform duration-300 ease-out-soft group-hover:translate-x-1 group-hover:text-accent-bright"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
