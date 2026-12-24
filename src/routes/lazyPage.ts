import { lazy, type ComponentType } from 'react'

const loaders: (() => Promise<unknown>)[] = []

/** A page whose code is downloaded separately from the rest of the app. */
export function lazyPage(load: () => Promise<ComponentType>) {
  loaders.push(load)
  return lazy(() => load().then((page) => ({ default: page })))
}

/**
 * Downloads those pages ahead of time, so opening one later is instant. If it
 * fails, the page is simply downloaded when it is opened.
 */
export function preloadPages() {
  for (const load of loaders) load().catch(() => {})
}
