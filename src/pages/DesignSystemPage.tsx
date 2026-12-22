import { Search } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/common/Button'
import { SectionHeading } from '@/components/common/SectionHeading'
import { Skeleton } from '@/components/common/Skeleton'
import { CreditBlock } from '@/components/movies/CreditBlock'
import { Poster } from '@/components/movies/Poster'
import { Rating } from '@/components/movies/Rating'
import { usePageTitle } from '@/hooks/usePageTitle'

// Written out in full because Tailwind only generates classes it can find.
const colors = [
  ['Canvas', 'bg-canvas'],
  ['Surface', 'bg-surface'],
  ['Raised', 'bg-raised'],
  ['Line', 'bg-line'],
  ['Subtle', 'bg-subtle'],
  ['Muted', 'bg-muted'],
  ['Ink', 'bg-ink'],
  ['Accent', 'bg-accent'],
  ['Rating', 'bg-rating'],
  ['Danger', 'bg-danger'],
] as const

function Specimen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line py-12">
      <SectionHeading title={title} />
      <div className="mt-8">{children}</div>
    </section>
  )
}

/** Development-only reference for the shared styles and components. */
export function DesignSystemPage() {
  usePageTitle('Design system')

  return (
    <div className="container-page pt-36 pb-20">
      <h1 className="pb-14 type-display">Design system</h1>

      <Specimen title="Color">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {colors.map(([name, background]) => (
            <li key={name}>
              <div className={`h-20 rounded-control border border-line ${background}`} />
              <p className="mt-2 text-sm text-muted">{name}</p>
            </li>
          ))}
        </ul>
      </Specimen>

      <Specimen title="Type">
        <p className="type-display">The Third Man</p>
        <p className="mt-6 type-heading">Section headings look like this</p>
        <p className="mt-6 max-w-prose text-muted">
          Body text stays at a normal width so longer passages, such as a plot summary, are
          comfortable to read.
        </p>
      </Specimen>

      <Specimen title="Buttons">
        <div className="flex flex-wrap items-center gap-4">
          <Button size="lg">
            <Search aria-hidden className="size-4" />
            Search films
          </Button>
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button isLoading>Saving</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Specimen>

      <Specimen title="Film details">
        <div className="space-y-7">
          <Rating value={8.1} />
          <CreditBlock
            credits={[
              { label: 'directed by', names: ['Carol Reed'] },
              { label: 'starring', names: ['Orson Welles', 'Joseph Cotten', 'Alida Valli'] },
              { label: 'written by', names: ['Graham Greene'] },
            ]}
          />
        </div>
      </Specimen>

      <Specimen title="Missing artwork">
        <div className="flex gap-6">
          <Poster className="w-44" title="The Third Man" url={null} />
          <Poster
            className="w-44"
            title="The Assassination of Jesse James by the Coward Robert Ford"
            url={null}
          />
        </div>
      </Specimen>

      <Specimen title="Loading">
        <div className="w-44">
          <Skeleton className="aspect-2/3 rounded-poster" />
          <Skeleton className="mt-3 h-4 w-3/4 rounded-poster" />
          <Skeleton className="mt-2 h-3 w-1/3 rounded-poster" />
        </div>
      </Specimen>
    </div>
  )
}
