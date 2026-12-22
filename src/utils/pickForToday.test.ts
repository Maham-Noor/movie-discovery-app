import { expect, it } from 'vitest'
import { pickForToday } from './pickForToday'

const items = ['a', 'b', 'c']

it('stays the same all day and moves on at midnight', () => {
  const morning = pickForToday(items, new Date(2026, 11, 22, 0, 1))
  const night = pickForToday(items, new Date(2026, 11, 22, 23, 59))
  const tomorrow = pickForToday(items, new Date(2026, 11, 23, 0, 1))
  expect(night).toBe(morning)
  expect(tomorrow).not.toBe(morning)
})

it('uses every item before repeating', () => {
  const days = [22, 23, 24].map((day) => pickForToday(items, new Date(2026, 11, day)))
  expect(new Set(days).size).toBe(3)
})
