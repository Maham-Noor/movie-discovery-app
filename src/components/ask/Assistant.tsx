import { useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Button } from '@/components/common/Button'
import { ErrorMessage } from '@/components/common/ErrorMessage'
import { MAX_FAVOURITE_TITLES } from '@/models/recommendation'
import { cn } from '@/utils/cn'
import { useFavourites } from '@/viewmodels/useFavourites'
import { useRecommendations } from '@/viewmodels/useRecommendations'
import { AskForm } from './AskForm'
import { moodIdeas, refinementIdeas } from './ideas'
import { RecommendationList, RecommendationSkeleton } from './RecommendationList'

export function Assistant({ userId }: { userId: string | null }) {
  const location = useLocation()
  // The home page can pass a request along, ready to send or change.
  const [text, setText] = useState<string>(location.state?.request ?? '')
  const [isTasteShared, setIsTasteShared] = useState(false)
  const favourites = useFavourites().state
  const { requests, picks, progress, asked, ask, retry, startOver } = useRecommendations(userId)

  const titles =
    userId !== null && favourites.status === 'success'
      ? favourites.data.slice(0, MAX_FAVOURITE_TITLES).map((movie) => movie.title)
      : []
  const isLoading = progress.status === 'loading'
  const hasStarted = requests.length > 0
  const current = requests.at(-1) ?? ''

  const fieldRef = useRef<HTMLTextAreaElement>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const isMotionReduced = useReducedMotion()

  // On a phone, the answer starts below the screen.
  useEffect(() => {
    if (!isLoading) return
    sectionRef.current?.scrollIntoView({ behavior: isMotionReduced ? 'auto' : 'smooth' })
  }, [isLoading, isMotionReduced])

  // An answer replaces the ideas, and with them the button that had focus.
  const answered = useRef(requests.length)
  useEffect(() => {
    if (answered.current === requests.length) return
    answered.current = requests.length
    // The form above changes height, which would push the heading off screen.
    if (requests.length > 0) sectionRef.current?.scrollIntoView()
    if (document.activeElement !== document.body) return
    if (requests.length > 0) headingRef.current?.focus({ preventScroll: true })
    else fieldRef.current?.focus()
  }, [requests.length])

  function send(request: string) {
    setText('')
    void ask(request, isTasteShared ? titles : [])
  }

  return (
    <>
      <div className="mt-10 max-w-4xl">
        <AskForm
          fieldRef={fieldRef}
          label={hasStarted ? 'What should change?' : 'Describe what you want to watch'}
          value={text}
          onChange={setText}
          onAsk={send}
          isLoading={isLoading}
          suggestions={hasStarted ? refinementIdeas : moodIdeas}
          favourites={
            titles.length > 0
              ? { count: titles.length, isShared: isTasteShared, onChange: setIsTasteShared }
              : undefined
          }
        />
      </div>

      <p role="status" className="sr-only">
        {isLoading && 'Looking for films'}
        {progress.status === 'idle' && hasStarted && describe(picks.length)}
      </p>

      {(hasStarted || progress.status !== 'idle') && (
        <section
          ref={sectionRef}
          aria-label="Suggestions"
          aria-busy={isLoading}
          className="mt-16 scroll-mt-28"
        >
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
            <div className="min-w-0">
              {requests.length > 1 && (
                <p className="mb-2 max-w-prose text-sm [overflow-wrap:anywhere] text-muted">
                  {requests.slice(0, -1).join(', then ')}, then
                </p>
              )}
              <h2
                ref={headingRef}
                tabIndex={-1}
                className="type-heading [overflow-wrap:anywhere] outline-none"
              >
                “{isLoading || !hasStarted ? asked : current}”
              </h2>
            </div>
            {hasStarted && (
              <Button variant="secondary" onClick={startOver}>
                Start over
              </Button>
            )}
          </div>

          <div className="mt-10">
            {isLoading && (
              <p className="mb-8 text-muted">
                Finding films and checking that each one exists. This can take a few seconds.
              </p>
            )}
            {progress.status === 'error' && (
              <div className="mb-12">
                <ErrorMessage error={progress.error} onRetry={retry} />
              </div>
            )}
            {isLoading && picks.length === 0 && <RecommendationSkeleton />}
            {picks.length > 0 && (
              <div className={cn('transition-opacity duration-300', isLoading && 'opacity-40')}>
                <RecommendationList key={requests.length} picks={picks} />
                <Button
                  variant="secondary"
                  className="mt-12"
                  onClick={() => fieldRef.current?.focus()}
                >
                  Change these suggestions
                </Button>
                <p className="mt-6 max-w-prose text-sm text-muted">
                  The reasons are written by AI and can be wrong. Everything else comes from OMDb,
                  which often lists the year of a film’s US release.
                </p>
              </div>
            )}
            {progress.status === 'idle' && picks.length === 0 && (
              <p className="max-w-prose text-lg text-muted">
                No films fit that. Describe a mood, a story or a film you like, or loosen a limit
                such as the year or length.
              </p>
            )}
          </div>
        </section>
      )}
    </>
  )
}

function describe(count: number) {
  if (count === 0) return 'No films fit that'
  return count === 1 ? '1 film suggested' : `${count} films suggested`
}
