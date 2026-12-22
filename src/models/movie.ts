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

/** Everything shown on a film's own page. Unknown facts are null or empty. */
export interface MovieDetails extends MovieSummary {
  plot: string | null
  runtimeMinutes: number | null
  /** Age rating as printed on the film, for example "PG-13". */
  certificate: string | null
  releaseDate: string | null
  directors: string[]
  writers: string[]
  actors: string[]
  languages: string[]
  countries: string[]
  awards: string | null
  boxOffice: string | null
  imdbVotes: number | null
  /** Scores from other sites, already formatted: "99%" or "97/100". */
  otherRatings: { source: string; value: string }[]
}
