import { useSyncExternalStore } from 'react'

export interface Notice {
  id: number
  text: string
  action?: { label: string; run: () => void }
}

let current: Notice | null = null
let lastId = 0
const listeners = new Set<() => void>()

function set(next: Notice | null) {
  current = next
  listeners.forEach((notify) => notify())
}

/** Short messages at the bottom of the screen. A new one replaces the last. */
export const notices = {
  show: (text: string, action?: Notice['action']) => set({ id: ++lastId, text, action }),
  dismiss: () => set(null),
}

const subscribe = (notify: () => void) => {
  listeners.add(notify)
  return () => {
    listeners.delete(notify)
  }
}

export const useNotice = () => useSyncExternalStore(subscribe, () => current)
