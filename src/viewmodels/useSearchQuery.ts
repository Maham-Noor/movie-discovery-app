import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

const TYPING_PAUSE_MS = 450
/** OMDb can't list matches for one letter, so wait for a second. */
const MIN_LENGTH_WHILE_TYPING = 2
const MAX_LENGTH = 100
const MAX_PAGE = 100

interface Draft {
  text: string
  /** The search on screen while typing, or null once the text was applied. */
  replaces: string | null
}

const tidy = (text: string) => text.trim().replace(/\s+/g, ' ').slice(0, MAX_LENGTH)

function parsePage(value: string | null) {
  const page = Number(value)
  return Number.isInteger(page) && page >= 1 && page <= MAX_PAGE ? page : 1
}

/**
 * Connects the search box to the address bar. The address holds the real
 * search, so results can be shared, refreshed and reached with Back. The draft
 * holds only what is being typed.
 */
export function useSearchQuery() {
  const [params, setParams] = useSearchParams()
  const query = tidy(params.get('q') ?? '')
  const page = parsePage(params.get('page'))

  const [draft, setDraft] = useState<Draft | null>(null)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  // If the address changes some other way, such as Back, it wins over the draft.
  const isDraftCurrent =
    draft !== null && (draft.replaces === query || (draft.replaces === null && tidy(draft.text) === query))
  const input = isDraftCurrent ? draft.text : query

  function apply(text: string) {
    window.clearTimeout(timer.current)
    setDraft({ text, replaces: null })
    const next = tidy(text)
    // Replacing keeps half-typed searches out of the browser history.
    if (next !== query) setParams(next ? { q: next } : {}, { replace: true })
  }

  function change(text: string) {
    window.clearTimeout(timer.current)
    const { length } = tidy(text)
    if (length === 0) return apply(text)

    setDraft({ text, replaces: query })
    if (length >= MIN_LENGTH_WHILE_TYPING) {
      timer.current = window.setTimeout(() => apply(text), TYPING_PAUSE_MS)
    }
  }

  return { query, page, input, change, submit: () => apply(input) }
}
