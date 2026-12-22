import { expect, it } from 'vitest'
import { formatRuntime } from './formatRuntime'

it.each([
  [104, '1 hr 44 min'],
  [120, '2 hr'],
  [45, '45 min'],
])('writes %i minutes as %s', (minutes, expected) => {
  expect(formatRuntime(minutes)).toBe(expected)
})
