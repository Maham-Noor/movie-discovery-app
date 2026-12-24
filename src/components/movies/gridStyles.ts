/** Most films per row on a wide screen. Fits collections of 12 and pages of 10. */
export type Columns = 5 | 6

export const gridStyles: Record<Columns, string> = {
  5: 'grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-5',
  6: 'grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4 xl:grid-cols-6',
}
