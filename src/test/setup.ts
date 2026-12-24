import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'
import { clearApiCache } from '@/services/api/client'
import { forgetReportedErrors } from '@/services/monitoring/reportError'
import { recentMovies } from '@/services/recentMovies'
import { notices } from '@/viewmodels/notices'
import { forgetConversation } from '@/viewmodels/useRecommendations'
import { fakeFirebase } from './fakeFirebaseAuth'
import { fakeFavourites } from './fakeFirestoreFavourites'

// Tests use accounts and favourites kept in memory, never a real Firebase project.
vi.mock('@/services/auth/firebaseAuth', () => import('./fakeFirebaseAuth'))
vi.mock('@/services/favourites/firestoreFavourites', () => import('./fakeFirestoreFavourites'))

// One second, the default, is too short when the computer is busy. Waiting
// ends as soon as the content appears, so passing tests are no slower.
configure({ asyncUtilTimeout: 5000 })

// Tests never touch the network. Requests stay pending unless a test says
// what they should return.
beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
  vi.stubEnv('VITE_SENTRY_DSN', '')
  vi.stubEnv('VITE_FIREBASE_API_KEY', 'test-key')
  vi.stubEnv('VITE_FIREBASE_PROJECT_ID', 'test-project')
})

afterEach(() => {
  cleanup()
  clearApiCache()
  forgetReportedErrors()
  recentMovies.clear()
  fakeFirebase.reset()
  fakeFavourites.reset()
  notices.dismiss()
  forgetConversation()
})

// jsdom can't tell what is on screen, so treat everything as visible.
vi.stubGlobal(
  'IntersectionObserver',
  class {
    private readonly callback: IntersectionObserverCallback
    constructor(callback: IntersectionObserverCallback) {
      this.callback = callback
    }
    observe(target: Element) {
      const entry = { target, isIntersecting: true } as IntersectionObserverEntry
      // Like a real browser, answer shortly after being asked, never at once.
      queueMicrotask(() => this.callback([entry], this as unknown as IntersectionObserver))
    }
    unobserve() {}
    disconnect() {}
  },
)

// jsdom does no layout, so nothing ever changes size.
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
)

// jsdom has no scrolling and no modal dialogs. These stand-ins cover only
// opening and closing; focus trapping and Escape need a real browser.
window.scrollTo = vi.fn()
Element.prototype.scrollIntoView = vi.fn()
HTMLDialogElement.prototype.showModal = function () {
  this.open = true
}
HTMLDialogElement.prototype.close = function () {
  this.open = false
  this.dispatchEvent(new Event('close'))
}
