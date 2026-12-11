import type { ProductReview } from '../api/types.ts'

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const

export type ReviewStarLevel = 1 | 2 | 3 | 4 | 5

export type ReviewSummaryCounts = Record<ReviewStarLevel, number>

export function getReviewStarLevel(rating: number): ReviewStarLevel {
  const rounded = Math.round(rating)
  if (rounded <= 1) {
    return 1
  }
  if (rounded >= 5) {
    return 5
  }
  return rounded as ReviewStarLevel
}

export function getReviewSummaryCounts(
  reviews: ProductReview[],
): ReviewSummaryCounts {
  const counts: ReviewSummaryCounts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
  for (const review of reviews) {
    const level = getReviewStarLevel(review.rating)
    counts[level] += 1
  }
  return counts
}

export function formatReviewDate(isoDate: string): string {
  const date = new Date(isoDate)
  const day = date.getUTCDate()
  const month = MONTHS[date.getUTCMonth()]
  const year = date.getUTCFullYear()
  return `${day} ${month} ${year}`
}

export function formatProductRating(rating: number): string {
  return rating.toFixed(2)
}