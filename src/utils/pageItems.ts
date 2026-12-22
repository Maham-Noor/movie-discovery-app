export type PageItem = number | 'gap'

/** Page links to show, for example 1 … 4 5 6 … 54. */
export function pageItems(current: number, count: number): PageItem[] {
  const shown = [1, current - 1, current, current + 1, count]
    .filter((page) => page >= 1 && page <= count)
    .filter((page, index, pages) => pages.indexOf(page) === index)

  return shown.flatMap((page, index) => {
    const skipped = page - (shown[index - 1] ?? 0) - 1
    // A gap that hides a single page is no shorter than the page itself.
    if (skipped === 1) return [page - 1, page]
    return skipped > 1 ? ['gap' as const, page] : [page]
  })
}
