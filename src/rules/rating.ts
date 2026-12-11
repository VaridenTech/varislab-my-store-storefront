export function getFilledStarCount(rating: number): number {
  return Math.round(rating)
}

export function formatReviewCount(count: number): string {
  if (count === 1) {
    return '(1)'
  }
  return `(${count})`
}

export function formatReviewsLabel(count: number): string {
  if (count === 1) {
    return '1 Review'
  }
  return `${count} Reviews`
}