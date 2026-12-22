import { useCallback, useEffect, useState } from 'react'

export type AsyncState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: unknown }

/**
 * Runs `load` and tracks its progress. Pass a stable function (useCallback):
 * a new one means "load something else" and starts again.
 */
export function useAsync<T>(load: () => Promise<T>) {
  const [attempt, setAttempt] = useState(0)
  const [settled, setSettled] = useState<{
    load: () => Promise<T>
    attempt: number
    state: AsyncState<T>
  } | null>(null)

  useEffect(() => {
    // A slow, outdated answer must never replace a newer one.
    let isCurrent = true
    const finish = (state: AsyncState<T>) => {
      if (isCurrent) setSettled({ load, attempt, state })
    }
    load().then(
      (data) => finish({ status: 'success', data }),
      (error: unknown) => finish({ status: 'error', error }),
    )
    return () => {
      isCurrent = false
    }
  }, [load, attempt])

  const retry = useCallback(() => setAttempt((current) => current + 1), [])

  // Anything settled for a previous request counts as still loading.
  const isFresh = settled?.load === load && settled.attempt === attempt
  const state: AsyncState<T> = isFresh ? settled.state : { status: 'loading' }
  return { state, retry }
}
