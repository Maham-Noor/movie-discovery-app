/** Stops a page that fails over and over from using up the monthly limit. */
const MAX_PER_VISIT = 10
const reported = new Set<string>()

/**
 * Sends an unexpected error to Sentry, so problems on the live site don't go
 * unnoticed. Does nothing without VITE_SENTRY_DSN. Sentry's code is downloaded
 * only when there is something to report, so it never slows a normal visit.
 */
export function reportError(error: unknown, details: Record<string, string> = {}) {
  const dsn: string | undefined = import.meta.env.VITE_SENTRY_DSN
  if (!dsn || !(error instanceof Error)) return
  // Browser extensions run inside our pages, but their errors aren't ours.
  if (error.stack?.includes('extension://')) return

  const key = [error.name, error.message, ...Object.values(details)].join()
  if (reported.has(key) || reported.size >= MAX_PER_VISIT) return
  reported.add(key)

  // Without a connection the report is lost, which must not cause a new error.
  import('./sentry').then((sentry) => sentry.send(dsn, error, details)).catch(() => {})
}

/** Reports every error that nothing else catches. */
export function watchForErrors() {
  window.addEventListener('error', (event) => reportError(event.error))
  window.addEventListener('unhandledrejection', (event) => reportError(event.reason))
}

export function forgetReportedErrors() {
  reported.clear()
}
