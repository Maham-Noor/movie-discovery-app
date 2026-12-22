import { useState, type FormEvent } from 'react'

type Errors<Name extends string> = Partial<Record<Name, string>>

interface FormOptions<Name extends string> {
  initial: Record<Name, string>
  /** One check per field. Returns what to fix, or nothing. */
  checks: Record<Name, (value: string) => string | undefined>
  onSubmit: (values: Record<Name, string>) => Promise<void>
}

/** Holds a form's values, checks them and tracks sending. */
export function useForm<Name extends string>({ initial, checks, onSubmit }: FormOptions<Name>) {
  const [values, setValues] = useState(initial)
  const [wasSubmitted, setWasSubmitted] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState<unknown>(null)

  const names = Object.keys(initial) as Name[]
  const errors: Errors<Name> = {}
  for (const name of names) errors[name] = checks[name](values[name])

  /** Everything a <TextField> needs. */
  const field = (name: Name) => ({
    name,
    value: values[name],
    onChange: (value: string) => setValues((current) => ({ ...current, [name]: value })),
    // Nobody likes being corrected while still typing the first time.
    error: wasSubmitted ? errors[name] : undefined,
  })

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSending) return
    setWasSubmitted(true)
    setError(null)

    const firstInvalid = names.find((name) => errors[name])
    if (firstInvalid) {
      const input = event.currentTarget.elements.namedItem(firstInvalid)
      if (input instanceof HTMLElement) input.focus()
      return
    }

    setIsSending(true)
    try {
      await onSubmit(values)
    } catch (failure) {
      setError(failure)
    } finally {
      setIsSending(false)
    }
  }

  return { field, handleSubmit, isSending, error }
}
