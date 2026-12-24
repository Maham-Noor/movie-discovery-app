import {
  BrowserClient,
  defaultStackParser,
  httpContextIntegration,
  linkedErrorsIntegration,
  makeFetchTransport,
  Scope,
  type ErrorEvent,
} from '@sentry/browser'

/** Keeps the page and browser, and drops searches and the previous page. */
export function withoutPersonalData(event: ErrorEvent): ErrorEvent {
  const { url, headers } = event.request ?? {}
  return {
    ...event,
    user: undefined,
    request: {
      url: url?.split(/[?#]/)[0],
      headers: headers?.['User-Agent'] ? { 'User-Agent': headers['User-Agent'] } : undefined,
    },
  }
}

let scope: Scope | null = null

function start(dsn: string) {
  const client = new BrowserClient({
    dsn,
    // Vercel fills these in. They show which version of the site failed.
    environment: import.meta.env.VITE_VERCEL_ENV ?? 'production',
    release: import.meta.env.VITE_VERCEL_GIT_COMMIT_SHA,
    transport: makeFetchTransport,
    stackParser: defaultStackParser,
    // Only what a report needs. Clicks and console messages are not recorded.
    integrations: [linkedErrorsIntegration(), httpContextIntegration()],
    dataCollection: { userInfo: false, urlQueryParams: false },
    beforeSend: withoutPersonalData,
  })
  const newScope = new Scope()
  newScope.setClient(client)
  client.init()
  return newScope
}

export function send(dsn: string, error: Error, details: Record<string, string>) {
  scope ??= start(dsn)
  const report = scope.clone()
  report.setTags(details)
  // Failures of different endpoints are different problems.
  report.setFingerprint(['{{ default }}', ...Object.values(details)])
  // Nobody expected these errors, so Sentry shouldn't rate them as harmless.
  report.captureException(error, { mechanism: { type: 'generic', handled: false } })
}
