import type { MovieSummary } from './movie'

/** Limits shared by the form and the server that checks it. */
export const MAX_REQUEST_LENGTH = 300
export const MAX_EARLIER_REQUESTS = 5
export const MAX_SEEN_TITLES = 40
export const MAX_FAVOURITE_TITLES = 12

/** What the browser sends when someone asks for films. */
export interface RecommendationRequest {
  request: string
  /** Earlier requests in this conversation, oldest first. */
  earlier: string[]
  /** Titles already suggested, so they aren't repeated. */
  seen: string[]
  /** Titles of favourites. Empty unless the visitor chose to share them. */
  favourites: string[]
}

export interface Recommendation {
  /** Facts from OMDb, never from the AI. */
  movie: MovieSummary
  runtimeMinutes: number | null
  /** Written by the AI. */
  reason: string
}

export interface RecommendationResult {
  /** Empty when nothing suitable was found. */
  picks: Recommendation[]
}
