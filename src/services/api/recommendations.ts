import type { RecommendationRequest, RecommendationResult } from '@/models/recommendation'
import { postJson } from './client'

export function getRecommendations(request: RecommendationRequest) {
  return postJson<RecommendationResult>('/api/recommend', request)
}
