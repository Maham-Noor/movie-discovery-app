import { useId, type Ref } from 'react'
import { Button } from '@/components/common/Button'
import { MAX_REQUEST_LENGTH } from '@/models/recommendation'

interface AskFormProps {
  fieldRef: Ref<HTMLTextAreaElement>
  label: string
  value: string
  onChange: (value: string) => void
  onAsk: (request: string) => void
  isLoading: boolean
  /** Ready-made requests, sent as soon as one is chosen. */
  suggestions: string[]
  /** Offered only to people who have favourites. */
  favourites?: { count: number; isShared: boolean; onChange: (isShared: boolean) => void }
}

export function AskForm({
  fieldRef,
  label,
  value,
  onChange,
  onAsk,
  isLoading,
  suggestions,
  favourites,
}: AskFormProps) {
  const id = useId()
  const submit = () => {
    if (value.trim() && !isLoading) onAsk(value.trim())
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <label htmlFor={id} className="text-sm font-medium text-muted">
        {label}
      </label>
      <div className="group relative mt-1 border-b border-line-strong">
        <textarea
          ref={fieldRef}
          id={id}
          rows={1}
          enterKeyHint="send"
          maxLength={MAX_REQUEST_LENGTH}
          aria-describedby={`${id}-privacy`}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            // Enter also confirms a word in Japanese or Chinese keyboards.
            if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
            event.preventDefault()
            submit()
          }}
          className="block scroll-mt-32 field-sizing-content max-h-72 min-h-16 w-full resize-none bg-transparent py-3 text-[clamp(1.5rem,1.1rem+1.8vw,2.5rem)] leading-tight font-bold caret-accent outline-none [font-stretch:72%]"
        />
        <span
          aria-hidden
          className="absolute inset-x-0 -bottom-0.5 h-[3px] origin-left scale-x-0 bg-accent transition-transform duration-500 ease-out-soft group-has-[textarea:focus]:scale-x-100"
        />
      </div>
      <p id={`${id}-privacy`} className="mt-3 text-sm text-muted">
        Answers come from Google Gemini. Google may review what you type, so leave out personal
        details.
      </p>

      {favourites && (
        <label className="mt-4 flex min-h-11 w-fit cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={favourites.isShared}
            onChange={(event) => favourites.onChange(event.target.checked)}
            className="size-5 shrink-0 accent-accent"
          />
          <span>
            Match my taste
            <span className="block text-sm text-muted">
              Sends the {favourites.count === 1 ? 'title' : 'titles'} of{' '}
              {favourites.count === 1 ? '1 favourite' : `${favourites.count} favourites`} to Google
            </span>
          </span>
        </label>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Button type="submit" size="lg" isLoading={isLoading}>
          Suggest films
        </Button>
        <ul aria-label="Ideas" className="flex flex-wrap gap-x-6">
          {suggestions.map((suggestion) => (
            <li key={suggestion}>
              <button
                type="button"
                disabled={isLoading}
                onClick={() => onAsk(suggestion)}
                className="inline-flex min-h-11 items-center text-left text-muted underline decoration-line-strong underline-offset-4 transition-colors hover:text-ink hover:decoration-accent disabled:opacity-60"
              >
                {suggestion}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </form>
  )
}
