import { describe, expect, it } from 'vitest'
import { pageItems } from './pageItems'

describe('pageItems', () => {
  it.each([
    [1, 1, [1]],
    [1, 3, [1, 2, 3]],
    [1, 54, [1, 2, 'gap', 54]],
    [5, 54, [1, 'gap', 4, 5, 6, 'gap', 54]],
    [54, 54, [1, 'gap', 53, 54]],
    // A single hidden page is shown instead of a gap.
    [4, 7, [1, 2, 3, 4, 5, 6, 7]],
  ])('page %i of %i', (page, count, expected) => {
    expect(pageItems(page, count)).toEqual(expected)
  })
})
