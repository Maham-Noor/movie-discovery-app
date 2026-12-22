import { useId, useState, type HTMLInputAutoCompleteAttribute } from 'react'
import { cn } from '@/utils/cn'

interface TextFieldProps {
  label: string
  name: string
  type?: 'text' | 'email' | 'password'
  value: string
  onChange: (value: string) => void
  autoComplete?: HTMLInputAutoCompleteAttribute
  hint?: string
  error?: string
}

export function TextField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  autoComplete,
  hint,
  error,
}: TextFieldProps) {
  const id = useId()
  const [isRevealed, setIsRevealed] = useState(false)
  const isPassword = type === 'password'
  const note = error ?? hint

  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-muted">
        {label}
      </label>
      <div className="relative mt-2">
        <input
          id={id}
          name={name}
          type={isPassword && isRevealed ? 'text' : type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? `${id}-note` : undefined}
          className={cn(
            'h-13 w-full rounded-control border bg-surface px-4 text-base caret-accent transition-colors',
            isPassword && 'pr-20',
            error ? 'border-danger' : 'border-line-strong hover:border-ink',
          )}
        />
        {isPassword && (
          <button
            type="button"
            aria-label="Show password"
            aria-pressed={isRevealed}
            onClick={() => setIsRevealed(!isRevealed)}
            className="absolute inset-y-1 right-1 min-w-16 rounded-control px-3 text-sm font-semibold text-muted hover:text-ink"
          >
            {isRevealed ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {note && (
        <p id={`${id}-note`} className={cn('mt-2 text-sm', error ? 'text-danger' : 'text-muted')}>
          {note}
        </p>
      )}
    </div>
  )
}
