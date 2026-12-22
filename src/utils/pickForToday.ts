const DAY_MS = 24 * 60 * 60 * 1000

/** Returns a different item each day, changing at midnight for the visitor. */
export function pickForToday<T>(items: readonly T[], now = new Date()): T | undefined {
  // Using the local calendar date avoids surprises when the clocks change.
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY_MS
  return items[today % items.length]
}
