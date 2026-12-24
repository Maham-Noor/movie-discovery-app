import { useEffect, useRef, useState } from 'react'
import {
  MAX_EARLIER_REQUESTS,
  MAX_SEEN_TITLES,
  type Recommendation,
} from '@/models/recommendation'
import { getRecommendations } from '@/services/api/recommendations'

interface Conversation {
  /** Everything asked so far, oldest first. */
  requests: string[]
  /** Titles suggested so far. */
  seen: string[]
  /** The latest suggestions. */
  picks: Recommendation[]
}

type Progress = { status: 'idle' } | { status: 'loading' } | { status: 'error'; error: unknown }

const empty: Conversation = { requests: [], seen: [], picks: [] }

// Kept outside React, so opening a film and coming back doesn't lose the
// suggestions. It lasts until the page reloads, for one person only.
let kept: { userId: string | null; conversation: Conversation } | null = null

export function forgetConversation() {
  kept = null
}

/** A conversation with the AI, where each request refines the ones before. */
export function useRecommendations(userId: string | null) {
  const [conversation, setConversation] = useState(
    kept?.userId === userId ? kept.conversation : empty,
  )
  const [progress, setProgress] = useState<Progress>({ status: 'idle' })
  const [lastAsked, setLastAsked] = useState({ request: '', favourites: [] as string[] })
  // Goes up with every question, so a late answer to an old one is ignored.
  const latest = useRef(0)
  useEffect(
    () => () => {
      latest.current += 1
    },
    [],
  )

  async function ask(request: string, favourites: string[]) {
    const question = ++latest.current
    setLastAsked({ request, favourites })
    setProgress({ status: 'loading' })
    try {
      const { requests, seen } = conversation
      const { picks } = await getRecommendations({
        request,
        earlier: requests.slice(-MAX_EARLIER_REQUESTS),
        seen: seen.slice(-MAX_SEEN_TITLES),
        favourites,
      })
      if (question !== latest.current) return
      const next = {
        requests: [...requests, request],
        seen: [...seen, ...picks.map(({ movie }) => movie.title)],
        picks,
      }
      kept = { userId, conversation: next }
      setConversation(next)
      setProgress({ status: 'idle' })
    } catch (error) {
      if (question === latest.current) setProgress({ status: 'error', error })
    }
  }

  function startOver() {
    latest.current += 1
    forgetConversation()
    setConversation(empty)
    setProgress({ status: 'idle' })
  }

  return {
    ...conversation,
    progress,
    asked: lastAsked.request,
    ask,
    retry: () => ask(lastAsked.request, lastAsked.favourites),
    startOver,
  }
}
