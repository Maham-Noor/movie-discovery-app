import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'
import { clearApiCache } from '@/services/api/client'
import { recentMovies } from '@/services/recentMovies'

// Tests never touch the network. Requests stay pending unless a test says
// what they should return.
beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
})

afterEach(() => {
  cleanup()
  clearApiCache()
  recentMovies.clear()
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
