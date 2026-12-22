/** A film as shown on a card. */
export interface MovieSummary {
  /** IMDb ID, for example "tt0041959". */
  id: string
  title: string
  year: number | null
  posterUrl: string | null
  /** IMDb score out of 10. OMDb leaves it out of search results. */
  rating: number | null
  /** Also missing from search results, where the list is empty. */
  genres: string[]
}

export interface MovieSearchResult {
  movies: MovieSummary[]
  total: number
  page: number
  pageCount: number
  /**
   * True when too many titles match to list, so only the film with exactly this
   * title is returned. Without this, films like "Up" could never be found.
   */
  exactTitleOnly: boolean
}
