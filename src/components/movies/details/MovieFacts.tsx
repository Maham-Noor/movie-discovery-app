import type { MovieDetails } from '@/models/movie'

/** Smaller facts in a simple list. Unknown ones are left out. */
export function MovieFacts({ movie }: { movie: MovieDetails }) {
  const facts = [
    { label: 'Released', value: movie.releaseDate },
    { label: movie.languages.length === 1 ? 'Language' : 'Languages', value: movie.languages.join(', ') },
    { label: movie.countries.length === 1 ? 'Country' : 'Countries', value: movie.countries.join(', ') },
    { label: 'Awards', value: movie.awards },
    { label: 'Box office', value: movie.boxOffice },
  ].filter((fact) => fact.value)
  if (facts.length === 0) return null

  return (
    <section aria-labelledby="facts-heading">
      <h2 id="facts-heading" className="type-heading">
        Details
      </h2>
      <dl className="mt-5 border-t border-line">
        {facts.map(({ label, value }) => (
          <div
            key={label}
            className="grid gap-x-8 gap-y-1 border-b border-line py-4 sm:grid-cols-[9rem_1fr]"
          >
            <dt className="text-muted">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
