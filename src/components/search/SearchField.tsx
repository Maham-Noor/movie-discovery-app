import { Search, X } from 'lucide-react'
import { useId, useRef } from 'react'

interface SearchFieldProps {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
}

/** Large search box, lettered like a film title. */
export function SearchField({ value, onChange, onSubmit }: SearchFieldProps) {
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
    >
      <label htmlFor={id} className="text-sm font-medium text-muted">
        Film title
      </label>
      {/* The focus style is the line below: it grows and changes color. */}
      <div className="group relative mt-1 flex items-center gap-3 border-b border-line-strong">
        <input
          ref={inputRef}
          id={id}
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          spellCheck={false}
          maxLength={100}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-16 w-full min-w-0 bg-transparent text-[clamp(1.75rem,1.2rem+2.4vw,3.25rem)] leading-none font-bold caret-accent outline-none [font-stretch:72%] sm:h-20 [&::-webkit-search-cancel-button]:hidden"
        />
        {value && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              onChange('')
              inputRef.current?.focus()
            }}
            className="grid size-11 shrink-0 place-items-center rounded-control text-muted hover:bg-raised hover:text-ink"
          >
            <X aria-hidden className="size-5" />
          </button>
        )}
        <button
          type="submit"
          aria-label="Search"
          className="grid size-11 shrink-0 place-items-center rounded-control bg-accent text-on-accent transition-colors hover:bg-accent-bright"
        >
          <Search aria-hidden className="size-5" />
        </button>
        <span
          aria-hidden
          className="absolute inset-x-0 -bottom-0.5 h-[3px] origin-left scale-x-0 bg-accent transition-transform duration-500 ease-out-soft group-has-[input:focus]:scale-x-100"
        />
      </div>
    </form>
  )
}
